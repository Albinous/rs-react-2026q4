import type { SavedLocation, SavedLocationsAction } from '../../types';
import { isSameLocation } from '../../utils';

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      const exists = state.some((savedLocation) => isSameLocation(savedLocation, action.location));
      return exists ? state : [...state, action.location];
    }
    case 'remove':
      return state.filter((savedLocation) => savedLocation.id !== action.id);
    case 'refetchStart':
      return state.map((savedLocation) =>
        savedLocation.id === action.id
          ? { ...savedLocation, status: 'loading', error: undefined }
          : savedLocation,
      );
    case 'refetchSuccess':
      return state.map((savedLocation) =>
        savedLocation.id === action.id
          ? { ...savedLocation, status: 'success', weather: action.weather }
          : savedLocation,
      );
    case 'refetchError':
      return state.map((savedLocation) =>
        savedLocation.id === action.id
          ? { ...savedLocation, status: 'error', error: action.error }
          : savedLocation,
      );
  }
}
