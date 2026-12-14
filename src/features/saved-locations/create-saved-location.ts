import type { SavedLocation, SearchState } from '../../types';

type SearchSuccess = Extract<SearchState, { status: 'success' }>;

export function createSavedLocation(result: SearchSuccess, id: string): SavedLocation {
  return {
    id,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    units: result.units,
    weather: result.weather,
    status: 'success',
  };
}
