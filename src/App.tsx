import { useState } from 'react';
import { type SearchQuery, type Units } from './types';
import { ErrorMessage, Loader, WeatherCard } from './components';
import { useWeatherSearch } from './hooks';
import { SearchBar } from './features';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const search = useWeatherSearch(query);

  function handleRetry(): void {
    if (!query) return;

    setQuery({ ...query });
  }

  return (
    <main>
      <section className="search">
        <h1>Weather Dashboard</h1>
        <SearchBar units={units} onUnitsChange={setUnits} onSearch={setQuery} />
      </section>

      <section className="search__result">
        {search.status === 'idle' && <p>Please enter the city name</p>}
        {search.status === 'loading' && <Loader />}
        {search.status === 'error' && (
          <ErrorMessage message={search.message} onRetry={handleRetry} />
        )}
        {search.status === 'success' && (
          <WeatherCard name={search.name} units={search.units} weather={search.weather} />
        )}
      </section>
    </main>
  );
}
