// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BookingFlowPage from '../BookingFlowPage.jsx';

const mockGetDoctors = vi.fn();
const mockGetDoctorById = vi.fn();
const mockGetDoctorSlots = vi.fn();
const mockGetClinics = vi.fn();
const mockGetDependents = vi.fn();
const mockGetAppointmentById = vi.fn();

vi.mock('../../../services/doctors.api.js', () => ({
  default: {
    getDoctors: (...args) => mockGetDoctors(...args),
    getDoctorById: (...args) => mockGetDoctorById(...args),
    getDoctorSlots: (...args) => mockGetDoctorSlots(...args),
  },
}));

vi.mock('../../../services/clinics.api.js', () => ({
  default: { getClinics: (...args) => mockGetClinics(...args) },
}));

vi.mock('../../../services/dependents.api.js', () => ({
  default: { getDependents: (...args) => mockGetDependents(...args) },
}));

vi.mock('../../../services/appointments.api.js', () => ({
  default: {
    getAppointmentById: (...args) => mockGetAppointmentById(...args),
    bookAppointment: vi.fn(),
    rescheduleAppointment: vi.fn(),
  },
}));

vi.mock('../../../context/useAuth.js', () => ({
  default: () => ({ user: { _id: 'p1', name: 'Priya Nair', email: 'priya@example.in' } }),
}));

vi.mock('../../../context/useSocket.js', () => ({
  default: () => ({ addNotification: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('BookingFlowPage error visibility & reschedule locking', () => {
  it('shows an error banner when the initial doctor directory fetch fails', async () => {
    mockGetDoctors.mockRejectedValueOnce(new Error('Directory unavailable'));
    mockGetClinics.mockResolvedValueOnce({ success: true, data: { clinics: [] } });
    mockGetDependents.mockResolvedValueOnce({ success: true, data: { dependents: [] } });

    render(
      <MemoryRouter initialEntries={['/book']}>
        <BookingFlowPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Directory unavailable')).toBeTruthy();
    });
  });

  it('locks reschedule flow to 2 steps and surfaces slot fetch errors cleanly', async () => {
    mockGetDoctors.mockResolvedValueOnce({ success: true, data: { doctors: [] } });
    mockGetClinics.mockResolvedValueOnce({ success: true, data: { clinics: [] } });
    mockGetDependents.mockResolvedValueOnce({ success: true, data: { dependents: [] } });
    mockGetAppointmentById.mockResolvedValueOnce({
      success: true,
      data: {
        appointment: {
          _id: 'appt123456',
          doctorId: { _id: 'doc1', name: 'Dr. Pranav Chatterjee' },
          bookedForType: 'self',
          reasonForVisit: 'Migraine follow-up',
        },
      },
    });
    mockGetDoctorById.mockResolvedValueOnce({
      success: true,
      data: {
        doctor: {
          _id: 'doc1',
          name: 'Dr. Pranav Chatterjee',
          specializationId: { name: 'Neurology' },
          clinicId: { name: 'Fortis Clinic', city: 'Mumbai' },
          consultationFee: 1100,
        },
      },
    });
    mockGetDoctorSlots.mockRejectedValueOnce(new Error('Slots service error'));

    render(
      <MemoryRouter initialEntries={['/book?rescheduleId=appt123456&doctorId=doc1']}>
        <BookingFlowPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Reschedule in place/i)).toBeTruthy();
      expect(screen.getByText('Slots service error')).toBeTruthy();
    });
    expect(screen.queryByText('Patient details')).toBeNull();
  });
});
