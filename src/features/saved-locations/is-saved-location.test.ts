import type { SavedLocation } from '../../types';
import { isSavedLocationArray } from './is-saved-location';

const london: SavedLocation = {
  id: '1',
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'metric',
  status: 'success',
};

describe('isSavedLocationArray', () => {
  it('returns false for non-array values', () => {
    expect(isSavedLocationArray('abc')).toBe(false);
  });
  it('returns false when an item misses fields', () => {
    expect(isSavedLocationArray([{ id: '1' }])).toBe(false);
  });
  it('returns true for valid locations', () => {
    expect(isSavedLocationArray([london])).toEqual(true);
  });
});
