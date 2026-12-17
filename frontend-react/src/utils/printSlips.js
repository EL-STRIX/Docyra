import { format } from 'date-fns';
import { formatAddress } from './formatAddress.js';

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

function openPrintPopup(htmlContent) {
  const printWin = window.open('', '_blank', 'width=800,height=900');
  if (!printWin) return;
  printWin.document.open();
  printWin.document.write(htmlContent);
  printWin.document.close();
  printWin.opener = null;
  setTimeout(() => {
    printWin.focus();
    printWin.print();
  }, 350);
}

export function printPrescriptionSlip({
  appointment,
  clinic,
  doctorProfile,
  doctorName,
  doctorSpecialization,
  patientName,
  patientAge,
  patientGender,
  patientPhone,
}) {
  if (!appointment) return;

  const clinicName = escapeHtml(clinic?.name || 'Docyra Healthcare Partner');
  const clinicAddress = escapeHtml(formatAddress(clinic?.address, doctorProfile?.clinicAddress || ''));
  const clinicPhone = escapeHtml(clinic?.contactPhone || '');
  const safeRef = escapeHtml(String(appointment._id || '').slice(-6));
  const dateStr = escapeHtml(format(new Date(appointment.slotStart), 'dd MMM yyyy'));
  const safePatientName = escapeHtml(patientName);
  const safePatientAge = escapeHtml(patientAge || '-');
  const safePatientGender = patientGender ? `/ ${escapeHtml(patientGender.toUpperCase())}` : '';
  const safePatientPhone = escapeHtml(patientPhone);
  const safeDoctorName = escapeHtml(doctorName);
  const safeDoctorSpec = escapeHtml(doctorSpecialization);
  const generatedOn = escapeHtml(new Date().toLocaleDateString('en-IN'));

  const medicines = appointment.prescription?.medicines || [];
  const rowsHtml = medicines
    .map(
      (m, idx) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; text-align: center; color: #6B7280;">${idx + 1}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; font-weight: 700; color: #111827;">${escapeHtml(m.name)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; color: #374151;">${escapeHtml(m.dosage || '-')}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; color: #374151;">${escapeHtml(m.frequency || '-')}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; color: #374151;">${escapeHtml(m.duration || '-')}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; color: #4B5563;">${escapeHtml(m.instructions || 'As advised')}</td>
      </tr>
    `
    )
    .join('');

  const adviceHtml = appointment.prescription?.generalAdvice
    ? `
      <div style="margin-top: 20px; padding: 12px 16px; background: #F8FAFC; border-left: 4px solid #0F5C54; border-radius: 4px;">
        <strong style="color: #0F5C54; font-size: 13px; text-transform: uppercase;">Doctor's General Advice:</strong>
        <p style="margin: 4px 0 0; color: #334155; font-size: 13px; line-height: 1.5;">${escapeHtml(appointment.prescription.generalAdvice)}</p>
      </div>
    `
    : '';

  const followUpHtml = appointment.prescription?.followUpDate
    ? `
      <div style="margin-top: 10px; font-size: 12px; color: #475569;">
        <strong>Follow-up Recommendation:</strong> ${escapeHtml(appointment.prescription.followUpDate)}
      </div>
    `
    : '';

  const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription Dispensing Slip - #${safeRef}</title>
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #1F2937; margin: 0; padding: 10px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0F5C54; padding-bottom: 14px; margin-bottom: 16px; }
          .clinic-name { font-size: 20px; font-weight: 800; color: #0F5C54; margin: 0; }
          .clinic-sub { font-size: 12px; color: #6B7280; margin-top: 3px; }
          .badge-dispense { font-size: 11px; font-weight: 800; background: #E6F4F1; color: #0F5C54; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #F9FAFB; padding: 12px 16px; border-radius: 8px; border: 1px solid #E5E7EB; margin-bottom: 20px; font-size: 12px; }
          .meta-item { margin-bottom: 4px; }
          .meta-lbl { color: #6B7280; font-weight: 600; width: 110px; display: inline-block; }
          .meta-val { font-weight: 700; color: #111827; }
          .table-title { font-size: 13px; font-weight: 800; color: #0F5C54; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
          th { background: #0F5C54; color: #FFFFFF; padding: 8px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; align-items: flex-end; padding-top: 20px; border-top: 1px solid #E5E7EB; font-size: 11px; color: #6B7280; }
          .sig-line { border-top: 1px solid #9CA3AF; width: 180px; text-align: center; padding-top: 6px; font-weight: 600; color: #111827; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="clinic-name">${clinicName}</h1>
            <div class="clinic-sub">${clinicAddress} ${clinicPhone ? `&bull; Tel: ${clinicPhone}` : ''}</div>
          </div>
          <div style="text-align: right;">
            <div class="badge-dispense">Prescription Slip</div>
            <div style="font-size: 11px; color: #6B7280; margin-top: 4px;">Ref #${safeRef} &bull; ${dateStr}</div>
          </div>
        </div>

        <div class="meta-grid">
          <div>
            <div class="meta-item"><span class="meta-lbl">Patient Name:</span> <span class="meta-val">${safePatientName}</span></div>
            <div class="meta-item"><span class="meta-lbl">Age / Gender:</span> <span class="meta-val">${safePatientAge} ${safePatientGender}</span></div>
            ${safePatientPhone ? `<div class="meta-item"><span class="meta-lbl">Phone:</span> <span class="meta-val">${safePatientPhone}</span></div>` : ''}
          </div>
          <div>
            <div class="meta-item"><span class="meta-lbl">Doctor:</span> <span class="meta-val">${safeDoctorName}</span></div>
            <div class="meta-item"><span class="meta-lbl">Specialty:</span> <span class="meta-val">${safeDoctorSpec}</span></div>
            <div class="meta-item"><span class="meta-lbl">Consultation:</span> <span class="meta-val">${dateStr}</span></div>
          </div>
        </div>

        <div class="table-title">Prescribed Medications</div>
        <table>
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">#</th>
              <th>Medicine Name</th>
              <th>Dosage</th>
              <th>Frequency</th>
              <th>Duration</th>
              <th>Instructions</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        ${adviceHtml}
        ${followUpHtml}

        <div class="footer">
          <div>Docyra Healthcare &bull; Generated on ${generatedOn}</div>
          <div class="sig-line">Doctor / Pharmacist Signature</div>
        </div>
      </body>
      </html>
    `;

  openPrintPopup(htmlContent);
}

export function printTestsSlip({
  appointment,
  clinic,
  doctorProfile,
  doctorName,
  doctorSpecialization,
  patientName,
  patientAge,
  patientGender,
  patientPhone,
  formatTestStatus,
}) {
  if (!appointment) return;

  const clinicName = escapeHtml(clinic?.name || 'Docyra Healthcare Partner');
  const clinicAddress = escapeHtml(formatAddress(clinic?.address, doctorProfile?.clinicAddress || ''));
  const clinicPhone = escapeHtml(clinic?.contactPhone || '');
  const safeRef = escapeHtml(String(appointment._id || '').slice(-6));
  const dateStr = escapeHtml(format(new Date(appointment.slotStart), 'dd MMM yyyy'));
  const safePatientName = escapeHtml(patientName);
  const safePatientAge = escapeHtml(patientAge || '-');
  const safePatientGender = patientGender ? `/ ${escapeHtml(patientGender.toUpperCase())}` : '';
  const safePatientPhone = escapeHtml(patientPhone);
  const safeDoctorName = escapeHtml(doctorName);
  const safeDoctorSpec = escapeHtml(doctorSpecialization);
  const generatedOn = escapeHtml(new Date().toLocaleDateString('en-IN'));

  const tests = appointment.medicalTests || [];
  const rowsHtml = tests
    .map(
      (t, idx) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; text-align: center; color: #6B7280;">${idx + 1}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; font-weight: 700; color: #111827;">${escapeHtml(t.testName)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; color: #374151;">${escapeHtml(t.instructions || 'Routine evaluation as requested')}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; text-align: center; text-transform: uppercase; font-weight: 600; color: #0F5C54;">${escapeHtml(formatTestStatus(t.status))}</td>
      </tr>
    `
    )
    .join('');

  const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Diagnostic Tests Requisition - #${safeRef}</title>
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #1F2937; margin: 0; padding: 10px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0F5C54; padding-bottom: 14px; margin-bottom: 16px; }
          .clinic-name { font-size: 20px; font-weight: 800; color: #0F5C54; margin: 0; }
          .clinic-sub { font-size: 12px; color: #6B7280; margin-top: 3px; }
          .badge-lab { font-size: 11px; font-weight: 800; background: #E6F4F1; color: #0F5C54; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #F9FAFB; padding: 12px 16px; border-radius: 8px; border: 1px solid #E5E7EB; margin-bottom: 20px; font-size: 12px; }
          .meta-item { margin-bottom: 4px; }
          .meta-lbl { color: #6B7280; font-weight: 600; width: 110px; display: inline-block; }
          .meta-val { font-weight: 700; color: #111827; }
          .table-title { font-size: 13px; font-weight: 800; color: #0F5C54; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
          th { background: #0F5C54; color: #FFFFFF; padding: 8px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
          .footer { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; padding-top: 20px; border-top: 1px solid #E5E7EB; font-size: 11px; color: #6B7280; }
          .sig-line { border-top: 1px solid #9CA3AF; width: 180px; text-align: center; padding-top: 6px; font-weight: 600; color: #111827; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="clinic-name">${clinicName}</h1>
            <div class="clinic-sub">${clinicAddress} ${clinicPhone ? `&bull; Tel: ${clinicPhone}` : ''}</div>
          </div>
          <div style="text-align: right;">
            <div class="badge-lab">Diagnostic / Lab Requisition Slip</div>
            <div style="font-size: 11px; color: #6B7280; margin-top: 4px;">Ref #${safeRef} &bull; ${dateStr}</div>
          </div>
        </div>

        <div class="meta-grid">
          <div>
            <div class="meta-item"><span class="meta-lbl">Patient Name:</span> <span class="meta-val">${safePatientName}</span></div>
            <div class="meta-item"><span class="meta-lbl">Age / Gender:</span> <span class="meta-val">${safePatientAge} ${safePatientGender}</span></div>
            ${safePatientPhone ? `<div class="meta-item"><span class="meta-lbl">Phone:</span> <span class="meta-val">${safePatientPhone}</span></div>` : ''}
          </div>
          <div>
            <div class="meta-item"><span class="meta-lbl">Referring Doctor:</span> <span class="meta-val">${safeDoctorName}</span></div>
            <div class="meta-item"><span class="meta-lbl">Department:</span> <span class="meta-val">${safeDoctorSpec}</span></div>
            <div class="meta-item"><span class="meta-lbl">Date Advised:</span> <span class="meta-val">${dateStr}</span></div>
          </div>
        </div>

        <div class="table-title">Advised Diagnostic Tests</div>
        <table>
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">#</th>
              <th>Test Name</th>
              <th>Clinical Notes / Instructions</th>
              <th style="width: 120px; text-align: center;">Current Status</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <div>Requisitioned via Docyra Healthcare &bull; Generated on ${generatedOn}</div>
          <div class="sig-line">Lab Technician / Pathologist Signature</div>
        </div>
      </body>
      </html>
    `;

  openPrintPopup(htmlContent);
}
