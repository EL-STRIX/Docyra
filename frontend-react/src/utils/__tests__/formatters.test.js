import { describe, it, expect } from 'vitest';
import { formatDoctorName, getApiErrorMessage } from '../formatters.js';

describe('formatDoctorName', () => {
  it('avoids doubling Dr. or Prof. titles', () => {
    expect(formatDoctorName('Dr. Pranav Chatterjee')).toBe('Dr. Pranav Chatterjee');
    expect(formatDoctorName('Prof. Asha Rao')).toBe('Prof. Asha Rao');
    expect(formatDoctorName('Ananya Nair')).toBe('Dr. Ananya Nair');
  });

  it('reads nested userId names and custom titles from doctor objects', () => {
    expect(formatDoctorName({ userId: { name: 'Kavita Iyer' } })).toBe('Dr. Kavita Iyer');
    expect(formatDoctorName({ doctorName: 'Suresh Menon', title: 'Prof.' })).toBe(
      'Prof. Suresh Menon'
    );
    expect(formatDoctorName(null, 'your doctor')).toBe('your doctor');
  });
});

describe('getApiErrorMessage', () => {
  it('prefers nested API error.message before top-level message or fallback', () => {
    const apiErr = {
      response: { data: { error: { message: 'Slot locked' }, message: 'Conflict' } },
      message: 'Request failed',
    };
    expect(getApiErrorMessage(apiErr, 'Fallback')).toBe('Slot locked');
    expect(getApiErrorMessage({ message: 'Network Error' }, 'Fallback')).toBe('Network Error');
    expect(getApiErrorMessage(null, 'Fallback')).toBe('Fallback');
  });
});
