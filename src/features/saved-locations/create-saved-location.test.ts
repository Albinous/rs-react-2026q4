import type { Weather } from '../../types';
import { createSavedLocation } from './create-saved-location';

it('creates a saved location from a search result', () => {
  const weather: Weather = { tempC: 10, code: 0, fetchedAt: 1 };
  const result = createSavedLocation(
    {
      status: 'success',
      name: 'London',
      latitude: 51.5,
      longitude: -0.12,
      units: 'metric',
      weather,
    },
    'test-id',
  );

  expect(result).toEqual({
    id: 'test-id',
    name: 'London',
    latitude: 51.5,
    longitude: -0.12,
    units: 'metric',
    weather,
    status: 'success',
  });
});
