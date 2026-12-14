import { savedLocationsReducer } from './saved-locations-reducer';
import type { SavedLocation, Weather } from '../../types';

const london: SavedLocation = {
  id: '1',
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'metric',
  status: 'success',
};

const paris: SavedLocation = {
  id: '2',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  status: 'success',
};

describe('savedLocationsReducer: add and remove', () => {
  it('adds a new location', () => {
    const result = savedLocationsReducer([], { type: 'add', location: london });
    expect(result).toEqual([london]);
  });

  it('does not add a location with the same coordinates', () => {
    const state = [london];
    const result = savedLocationsReducer(state, {
      type: 'add',
      location: { ...london, id: '99' },
    });
    expect(result).toBe(state);
  });

  it('removes a location by id', () => {
    const state = [london, paris];
    const result = savedLocationsReducer(state, { type: 'remove', id: '1' });
    expect(result).toEqual([paris]);
  });
});

describe('savedLocationsReducer: refetch', () => {
  it('sets loading status and clears error on refetchStart', () => {
    const failedLondon: SavedLocation = { ...london, status: 'error', error: 'Old error' };
    const result = savedLocationsReducer([failedLondon], { type: 'refetchStart', id: '1' });
    expect(result[0].status).toBe('loading');
    expect(result[0].error).toBeUndefined();
  });

  it('sets success status and new weather on refetchSuccess', () => {
    const loadingLondon: SavedLocation = { ...london, status: 'loading' };
    const newWeather: Weather = { tempC: 12.5, code: 3, fetchedAt: 1000 };

    const result = savedLocationsReducer([loadingLondon, paris], {
      type: 'refetchSuccess',
      id: '1',
      weather: newWeather,
    });
    expect(result[0].status).toBe('success');
    expect(result[0].weather).toEqual(newWeather);
  });

  it('sets error status and message on refetchError', () => {
    const oldWeather: Weather = { tempC: 5, code: 1, fetchedAt: 500 };
    const loadingLondon: SavedLocation = { ...london, status: 'loading', weather: oldWeather };
    const errorMessage = 'Weather service is unavailable right now. Please try again later.';

    const result = savedLocationsReducer([loadingLondon, paris], {
      type: 'refetchError',
      id: '1',
      error: errorMessage,
    });
    expect(result[0].status).toBe('error');
    expect(result[0].error).toBe(errorMessage);
    expect(result[0].weather).toEqual(oldWeather);
  });

  it('does not change other locations', () => {
    const state = [london, paris];
    const result = savedLocationsReducer(state, { type: 'refetchStart', id: '1' });
    expect(result[1]).toBe(paris);
  });
});
