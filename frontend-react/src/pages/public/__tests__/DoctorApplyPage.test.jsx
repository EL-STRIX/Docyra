// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DoctorApplyPage from '../DoctorApplyPage.jsx';

const mockGetSpecializations = vi.fn();
const mockGetClinics = vi.fn();

vi.mock('../../../services/specializations.api.js', () => ({
  default: { getSpecializations: (...args) => mockGetSpecializations(...args) },
}));

vi.mock('../../../services/clinics.api.js', () => ({
  default: { getClinics: (...args) => mockGetClinics(...args) },
}));

vi.mock('../../../services/doctors.api.js', () => ({
  default: { applyDoctor: vi.fn() },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('DoctorApplyPage option loading & recovery', () => {
  it('renders an explicit error with retry when clinics/specializations fail to load, and recovers on retry', async () => {
    mockGetSpecializations.mockRejectedValueOnce(new Error('Network timeout'));
    mockGetClinics.mockResolvedValueOnce({ success: true, data: { clinics: [] } });

    render(
      <MemoryRouter>
        <DoctorApplyPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Could not load application options')).toBeTruthy();
    });

    mockGetSpecializations.mockResolvedValueOnce({
      success: true,
      data: { specializations: [{ _id: 'spec1', name: 'Cardiology' }] },
    });
    mockGetClinics.mockResolvedValueOnce({
      success: true,
      data: { clinics: [{ _id: 'clinic1', name: 'Fortis Clinic' }] },
    });

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Dr. Rajesh Gupta')).toBeTruthy();
    });
    expect(mockGetSpecializations).toHaveBeenCalledTimes(2);
    expect(mockGetClinics).toHaveBeenCalledTimes(2);
  });
});
