import { useReducer } from 'react';
import type { SavedLocation, Weather } from '../../types';
import { savedLocationsReducer } from './saved-locations-reducer';
import { isSavedLocationArray } from './is-saved-location';
import { readLocalStorage, useLocalStorage } from '../../hooks';

const STORAGE_KEY = 'weather:saved-locations';

export function useSavedLocations() {
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, [], () =>
    readLocalStorage(STORAGE_KEY, [], isSavedLocationArray),
  );
  useLocalStorage(STORAGE_KEY, savedLocations);

  function add(location: SavedLocation) {
    dispatch({ type: 'add', location });
  }
  function remove(id: string) {
    dispatch({
      type: 'remove',
      id,
    });
  }
  function refetchStart(id: string) {
    dispatch({
      type: 'refetchStart',
      id,
    });
  }
  function refetchSuccess(id: string, weather: Weather) {
    dispatch({
      type: 'refetchSuccess',
      id,
      weather,
    });
  }
  function refetchError(id: string, message: string) {
    dispatch({
      type: 'refetchError',
      id,
      error: message,
    });
  }

  return { savedLocations, add, remove, refetchStart, refetchSuccess, refetchError };
}
