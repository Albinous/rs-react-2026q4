import { useState } from 'react';
import { type SearchQuery, type Units } from './types';
import { useWeatherSearch } from './hooks';
import {
  createSavedLocation,
  SavedLocations,
  SearchBar,
  SearchResult,
  useSavedLocations,
} from './features';
import { isSameLocation } from './utils';
import { CrashButton } from './components';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const search = useWeatherSearch(query);
  const { savedLocations, add, remove, refetchStart, refetchSuccess, refetchError } =
    useSavedLocations();

  const isSaved =
    search.status === 'success' &&
    savedLocations.some((savedLocation) => isSameLocation(savedLocation, search));

  function handleRetry(): void {
    if (!query) return;

    setQuery({ ...query });
  }

  function handleSave(): void {
    if (search.status !== 'success') return;
    add(createSavedLocation(search, crypto.randomUUID()));
  }

  return (
    <main>
      <section className="search">
        <h1>Weather Dashboard</h1>
        <CrashButton />
        <SearchBar units={units} onUnitsChange={setUnits} onSearch={setQuery} />
      </section>
      <SearchResult search={search} isSaved={isSaved} onSave={handleSave} onRetry={handleRetry} />
      <SavedLocations
        locations={savedLocations}
        onRemove={remove}
        onRefetch={refetchStart}
        onRefetchSuccess={refetchSuccess}
        onRefetchError={refetchError}
      />
    </main>
  );
}
