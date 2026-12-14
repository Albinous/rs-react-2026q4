import { useEffect, useEffectEvent } from 'react';
import type { SavedLocation, Weather } from '../types';
import { getWeather } from '../api/open-meteo';

interface LocationRefetchParams {
  location: SavedLocation;
  onRefetchSuccess: (id: string, weather: Weather) => void;
  onRefetchError: (id: string, message: string) => void;
}

export function useLocationRefetch({
  location,
  onRefetchSuccess,
  onRefetchError,
}: LocationRefetchParams) {
  const handleSuccess = useEffectEvent(onRefetchSuccess);
  const handleError = useEffectEvent(onRefetchError);

  const { id, status, latitude, longitude, units } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();

    void (async () => {
      try {
        const weather = await getWeather(latitude, longitude, units, controller.signal);
        handleSuccess(id, weather);
      } catch (error) {
        if (controller.signal.aborted) return;

        handleError(id, error instanceof Error ? error.message : 'Something went wrong');
      }
    })();

    return () => controller.abort();
  }, [id, status, latitude, longitude, units]);
}
