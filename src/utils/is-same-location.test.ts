import { isSameLocation } from './is-same-location';

describe('isSameLocation', () => {
  it('returns true for equal coordinates', () => {
    const a = { latitude: 51.5, longitude: -0.12 };
    const b = { latitude: 51.5, longitude: -0.12 };

    expect(isSameLocation(a, b)).toBe(true);
  });

  it('returns false when longitude differs', () => {
    const a = { latitude: 51.5, longitude: -0.12 };
    const b = { latitude: 51.5, longitude: -0.11 };

    expect(isSameLocation(a, b)).toBe(false);
  });
});
