import { useEffect, useState } from 'react';
import type { SearchQuery, SearchResult, SearchState } from '../types';
import { getCity, getWeather } from '../api/open-meteo';

export function useWeatherSearch(query: SearchQuery | null): SearchState {
  const [result, setResult] = useState<{ query: SearchQuery; state: SearchResult } | null>(null);

  useEffect(() => {
    if (!query) {
      return;
    }

    const controller = new AbortController();

    void (async () => {
      try {
        const city = await getCity(query.name, controller.signal);
        const weather = await getWeather(
          city.latitude,
          city.longitude,
          query.units,
          controller.signal,
        );
        setResult({
          query,
          state: {
            status: 'success',
            name: city.name,
            latitude: city.latitude,
            longitude: city.longitude,
            weather,
            units: query.units,
          },
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Something went wrong';
        setResult({ query, state: { status: 'error', message } });
      }
    })();

    return () => controller.abort();
  }, [query]);

  if (!query) {
    return { status: 'idle' };
  }
  if (result?.query !== query) return { status: 'loading' };
  return result.state;
}
