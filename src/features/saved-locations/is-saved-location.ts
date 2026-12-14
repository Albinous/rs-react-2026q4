import type { SavedLocation } from '../../types';

export function isSavedLocationArray(value: unknown): value is SavedLocation[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item: unknown) =>
        typeof item === 'object' &&
        item !== null &&
        'id' in item &&
        typeof item.id === 'string' &&
        'name' in item &&
        typeof item.name === 'string' &&
        'latitude' in item &&
        typeof item.latitude === 'number' &&
        'longitude' in item &&
        typeof item.longitude === 'number' &&
        'units' in item &&
        (item.units === 'metric' || item.units === 'imperial'),
    )
  );
}
