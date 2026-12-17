import mongoose from 'mongoose';
import { Waitlist, DoctorProfile, AppointmentSlot } from '../models/index.js';
import { appointmentService } from './appointmentService.js';
import {
  NotFoundError,
  BadRequestError,
  ForbiddenError,
} from '../utils/AppError.js';
import { ERROR_CODES } from '../config/constants.js';
import logger from '../utils/logger.js';
import notificationService from './notificationService.js';

class WaitlistService {
  /**
   * Filter future open slots matching optional waitlist date window
   */
  _filterMatchingSlots(slots, desiredStart, desiredEnd) {
    if (!slots || slots.length === 0) return [];
    const startBound = desiredStart ? new Date(desiredStart) : null;
    const endBound = desiredEnd ? new Date(desiredEnd) : null;
    return slots.filter((slot) => {
      const t = new Date(slot.slotStart);
      if (startBound && t < startBound) return false;
      if (endBound && t > endBound) return false;
      return true;
    });
  }

  /**
   * Patient: Join waitlist for a doctor (optional date range)
   */
  async joinWaitlist({ patientId, doctorId, desiredDateRangeStart, desiredDateRangeEnd }) {
    const doctor = await DoctorProfile.findById(doctorId);
    if (!doctor || !doctor.isApproved) {
      throw new NotFoundError('Doctor not found or not approved', ERROR_CODES.DOCTOR_NOT_FOUND);
    }

    let startDate = null;
    let endDate = null;

    if (desiredDateRangeStart) {
      startDate = new Date(desiredDateRangeStart);
      if (isNaN(startDate.getTime())) {
        throw new BadRequestError('Invalid date format for desired date range', ERROR_CODES.VALIDATION_ERROR);
      }
    }

    if (desiredDateRangeEnd) {
      endDate = new Date(desiredDateRangeEnd);
      if (isNaN(endDate.getTime())) {
        throw new BadRequestError('Invalid date format for desired date range', ERROR_CODES.VALIDATION_ERROR);
      }
    }

    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestError('desiredDateRangeEnd must be after desiredDateRangeStart', ERROR_CODES.VALIDATION_ERROR);
    }

    const now = new Date();
    const futureOpenSlots = await AppointmentSlot.find({
      doctorId: doctor._id,
      isBooked: false,
      slotStart: { $gte: now },
    })
      .select('slotStart')
      .sort({ slotStart: 1 })
      .lean();

    const matchingOpenSlots = this._filterMatchingSlots(futureOpenSlots, startDate, endDate);
    const hasOpenSlots = matchingOpenSlots.length > 0;

    // Prevent duplicate active waitlist entries (waiting or notified) for the same doctor
    const query = {
      patientId: new mongoose.Types.ObjectId(patientId),
      doctorId: doctor._id,
      status: { $in: ['waiting', 'notified'] },
    };
    if (startDate) query.desiredDateRangeStart = startDate;
    if (endDate) query.desiredDateRangeEnd = endDate;

    const existing = await Waitlist.findOne(query).sort({ createdAt: 1 });

    if (existing) {
      if (hasOpenSlots && existing.status === 'waiting') {
        existing.status = 'notified';
        existing.notifiedAt = existing.notifiedAt || now;
        await existing.save();
      }
      const existingObj = existing.toObject();
      existingObj.openSlotCount = matchingOpenSlots.length;
      existingObj.nextOpenSlotStart = matchingOpenSlots[0]?.slotStart || null;
      return existingObj;
    }

    const waitlistEntry = await Waitlist.create({
      patientId: new mongoose.Types.ObjectId(patientId),
      doctorId: doctor._id,
      desiredDateRangeStart: startDate,
      desiredDateRangeEnd: endDate,
      status: hasOpenSlots ? 'notified' : 'waiting',
      notifiedAt: hasOpenSlots ? now : null,
      claimExpiresAt: null,
    });

    logger.info(
      `Patient ${patientId} joined waitlist for Doctor ${doctorId} (status: ${waitlistEntry.status}, openSlots: ${matchingOpenSlots.length})`
    );
    const entryObj = waitlistEntry.toObject();
    entryObj.openSlotCount = matchingOpenSlots.length;
    entryObj.nextOpenSlotStart = matchingOpenSlots[0]?.slotStart || null;
    return entryObj;
  }

  /**
   * FIFO Waitlist claim trigger on appointment/slot cancellation (Architecture 7.6)
   */
  async processCancellation(doctorId, cancelledSlotStart) {
    const slotTime = new Date(cancelledSlotStart);

    // Find earliest waiting patient in FIFO order
    const candidate = await Waitlist.findOne({
      doctorId: new mongoose.Types.ObjectId(doctorId),
      status: 'waiting',
      $and: [
        {
          $or: [
            { desiredDateRangeStart: null },
            { desiredDateRangeStart: { $exists: false } },
            { desiredDateRangeStart: { $lte: slotTime } },
          ],
        },
        {
          $or: [
            { desiredDateRangeEnd: null },
            { desiredDateRangeEnd: { $exists: false } },
            { desiredDateRangeEnd: { $gte: slotTime } },
          ],
        },
      ],
    }).sort({ createdAt: 1 });

    if (!candidate) {
      logger.info(`No waiting patients found for cancelled slot at ${slotTime.toISOString()}`);
      return null;
    }

    candidate.status = 'notified';
    candidate.notifiedAt = new Date();
    candidate.claimExpiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours claim window
    await candidate.save();

    logger.info(
      `Waitlist candidate notified: Patient ${candidate.patientId} for Doctor ${doctorId} (Slot: ${slotTime.toISOString()})`
    );

    try {
      notificationService.dispatch('waitlist:slotAvailable', {
        waitlistId: candidate._id,
        patientId: candidate.patientId?.toString(),
        doctorId: doctorId?.toString(),
        slotStart: slotTime,
        message: 'A slot has become available matching your waitlist preference!',
      }).catch((e) => logger.warn(`Waitlist dispatch failed: ${e.message}`));
    } catch (err) {
      logger.warn(`Failed to dispatch waitlist notification: ${err.message}`);
    }

    return candidate;
  }

  /**
   * Patient: Claim notified waitlist slot
   */
  async claimSlot({ waitlistId, slotId, reasonForVisit, notes, captchaToken }, patientId) {
    const waitlist = await Waitlist.findById(waitlistId);
    if (!waitlist) {
      throw new NotFoundError('Waitlist entry not found', ERROR_CODES.NOT_FOUND);
    }

    if (waitlist.patientId.toString() !== patientId) {
      throw new ForbiddenError('You do not have permission to claim this waitlist slot', ERROR_CODES.FORBIDDEN);
    }

    if (waitlist.status !== 'notified') {
      throw new BadRequestError('Waitlist slot is not in notified status', ERROR_CODES.VALIDATION_ERROR);
    }

    if (waitlist.claimExpiresAt && new Date() > new Date(waitlist.claimExpiresAt)) {
      waitlist.status = 'expired';
      await waitlist.save();
      throw new BadRequestError('Waitlist claim window has expired', ERROR_CODES.VALIDATION_ERROR);
    }

    // Execute booking transaction
    const appointment = await appointmentService.bookSlot({
      patientId,
      doctorId: waitlist.doctorId,
      slotId,
      reasonForVisit: reasonForVisit || 'Booked via waitlist',
      notes: notes || '',
      captchaToken,
    });

    waitlist.status = 'claimed';
    await waitlist.save();

    logger.info(`Waitlist ${waitlist._id} claimed successfully by patient ${patientId}`);
    return appointment;
  }

  /**
   * Patient: List my waitlist entries with live open slot availability
   */
  async getMyWaitlists(patientId) {
    const entries = await Waitlist.find({
      patientId: new mongoose.Types.ObjectId(patientId),
      status: { $nin: ['cancelled'] },
    })
      .populate({
        path: 'doctorId',
        populate: [
          { path: 'userId', select: 'name profilePhotoUrl' },
          { path: 'specializationId', select: 'name' },
          { path: 'clinicId', select: 'name city' },
        ],
      })
      .sort({ createdAt: -1 })
      .lean();

    if (entries.length === 0) {
      return entries;
    }

    const now = new Date();
    const doctorIds = [
      ...new Set(
        entries
          .map((e) => (typeof e.doctorId === 'object' ? e.doctorId?._id : e.doctorId))
          .filter(Boolean)
          .map((id) => id.toString())
      ),
    ];

    const openSlots = await AppointmentSlot.find({
      doctorId: { $in: doctorIds.map((id) => new mongoose.Types.ObjectId(id)) },
      isBooked: false,
      slotStart: { $gte: now },
    })
      .select('doctorId slotStart')
      .sort({ slotStart: 1 })
      .lean();

    const slotsByDoctor = new Map();
    for (const slot of openSlots) {
      const key = slot.doctorId.toString();
      if (!slotsByDoctor.has(key)) {
        slotsByDoctor.set(key, []);
      }
      slotsByDoctor.get(key).push(slot);
    }

    const bulkUpdates = [];
    const enriched = entries.map((entry) => {
      const docId =
        (typeof entry.doctorId === 'object' ? entry.doctorId?._id : entry.doctorId)?.toString() || '';
      const doctorSlots = slotsByDoctor.get(docId) || [];
      const matchingSlots = this._filterMatchingSlots(
        doctorSlots,
        entry.desiredDateRangeStart,
        entry.desiredDateRangeEnd
      );
      const openSlotCount = matchingSlots.length;
      const nextOpenSlotStart = matchingSlots[0]?.slotStart || null;

      let status = entry.status;
      let notifiedAt = entry.notifiedAt;

      if (openSlotCount > 0 && status === 'waiting') {
        status = 'notified';
        notifiedAt = notifiedAt || now;
        bulkUpdates.push({
          updateOne: {
            filter: { _id: entry._id },
            update: { $set: { status: 'notified', notifiedAt } },
          },
        });
      } else if (
        openSlotCount === 0 &&
        status === 'notified' &&
        (!entry.claimExpiresAt || new Date(entry.claimExpiresAt) <= now)
      ) {
        status = 'waiting';
        notifiedAt = null;
        bulkUpdates.push({
          updateOne: {
            filter: { _id: entry._id },
            update: { $set: { status: 'waiting', notifiedAt: null, claimExpiresAt: null } },
          },
        });
      }

      return {
        ...entry,
        status,
        notifiedAt,
        openSlotCount,
        nextOpenSlotStart,
      };
    });

    if (bulkUpdates.length > 0) {
      await Waitlist.bulkWrite(bulkUpdates);
    }

    return enriched;
  }

  /**
   * Patient: Cancel waitlist request
   */
  async cancelWaitlist(waitlistId, patientId) {
    const entry = await Waitlist.findOne({
      _id: waitlistId,
      patientId: new mongoose.Types.ObjectId(patientId),
    });

    if (!entry) {
      throw new NotFoundError('Waitlist entry not found', ERROR_CODES.NOT_FOUND);
    }

    entry.status = 'cancelled';
    await entry.save();

    logger.info(`Waitlist ${waitlistId} cancelled by patient ${patientId}`);
    return entry;
  }
}

export const waitlistService = new WaitlistService();
export default waitlistService;
