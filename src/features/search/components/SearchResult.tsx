import { ErrorMessage, Loader, WeatherCard } from '../../../components';
import type { SearchState } from '../../../types';

interface SearchResultProps {
  search: SearchState;
  isSaved: boolean;
  onSave: () => void;
  onRetry: () => void;
}

export function SearchResult({ search, isSaved, onSave, onRetry }: SearchResultProps) {
  return (
    <section className="search__result">
      {search.status === 'idle' && <p>Please enter the city name</p>}
      {search.status === 'loading' && <Loader />}
      {search.status === 'error' && <ErrorMessage message={search.message} onRetry={onRetry} />}
      {search.status === 'success' && (
        <div>
          <WeatherCard name={search.name} units={search.units} weather={search.weather} />
          <button type="button" onClick={onSave} disabled={isSaved}>
            Save
          </button>
        </div>
      )}
    </section>
  );
}
