import { describe, it, expect } from 'vitest';
import { formatAddress } from '../formatAddress.js';

describe('formatAddress', () => {
  it('returns fallback for nullish or blank values', () => {
    expect(formatAddress(null)).toBe('Address on file');
    expect(formatAddress('   ', 'No address')).toBe('No address');
  });

  it('formats structured clinic objects without duplicating city', () => {
    expect(formatAddress({ address: '42 Linking Road, Mumbai', city: 'Mumbai' })).toBe(
      '42 Linking Road, Mumbai'
    );
    expect(formatAddress({ address: '42 Linking Road', city: 'Mumbai' })).toBe(
      '42 Linking Road, Mumbai'
    );
    expect(
      formatAddress({
        line1: '10 MG Road',
        city: 'Bengaluru',
        state: 'KA',
        pincode: '560001',
      })
    ).toBe('10 MG Road, Bengaluru, KA, 560001');
  });

  it('flattens arrays of address strings cleanly', () => {
    expect(formatAddress(['Suite 4', '', 'Chennai'])).toBe('Suite 4, Chennai');
  });
});
