import { useReducer, useState } from 'react';
import { type SearchQuery, type Units } from './types';
import { useWeatherSearch } from './hooks';
import {
  createSavedLocation,
  SavedLocations,
  savedLocationsReducer,
  SearchBar,
  SearchResult,
} from './features';
import { isSameLocation } from './utils';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const search = useWeatherSearch(query);
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);

  const isSaved =
    search.status === 'success' &&
    savedLocations.some((savedLocation) => isSameLocation(savedLocation, search));

  function handleRetry(): void {
    if (!query) return;

    setQuery({ ...query });
  }

  function handleSave(): void {
    if (search.status !== 'success') return;
    dispatch({
      type: 'add',
      location: createSavedLocation(search, crypto.randomUUID()),
    });
  }

  function handleRemove(id: string): void {
    dispatch({
      type: 'remove',
      id,
    });
  }

  return (
    <main>
      <section className="search">
        <h1>Weather Dashboard</h1>
        <SearchBar units={units} onUnitsChange={setUnits} onSearch={setQuery} />
      </section>
      <SearchResult search={search} isSaved={isSaved} onSave={handleSave} onRetry={handleRetry} />
      <SavedLocations locations={savedLocations} onRemove={handleRemove} onRefetch={() => {}} />
    </main>
  );
}
