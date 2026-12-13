import { useState } from 'react';
import { type SearchQuery, type Units } from './types';
import { SearchBar } from './features/search/components/SearchBar';
import { useWeatherSearch } from './hooks/weather-search';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const search = useWeatherSearch(query);

  function getStatusResult(): string {
    if (search.status === 'idle') {
      return 'Please enter the city name';
    } else if (search.status === 'loading') {
      return 'Loading...';
    } else if (search.status === 'error') {
      return search.message;
    }

    return `${search.name} ${search.weather.tempC}`;
  }

  return (
    <main>
      <section className="search">
        <h1>Weather Dashboard</h1>
        <SearchBar units={units} onUnitsChange={setUnits} onSearch={setQuery} />
      </section>

      <section className="search__result">
        <span>{getStatusResult()}</span>
      </section>
    </main>
  );
}
