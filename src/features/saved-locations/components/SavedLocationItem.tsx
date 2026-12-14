import { ErrorMessage, Loader, WeatherCard } from '../../../components';
import { useLocationRefetch } from '../../../hooks';
import type { SavedLocation, Weather } from '../../../types';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: Weather) => void;
  onRefetchError: (id: string, message: string) => void;
}

export function SavedLocationItem({
  location,
  onRemove,
  onRefetch,
  onRefetchSuccess,
  onRefetchError,
}: SavedLocationItemProps) {
  useLocationRefetch({ location, onRefetchSuccess, onRefetchError });

  return (
    <li>
      {location.weather ? (
        <WeatherCard
          name={location.name}
          units={location.units}
          weather={location.weather}
          headingLevel={3}
        />
      ) : (
        <span>{location.name} - No data yet</span>
      )}
      {location.status === 'loading' && <Loader />}
      {location.status === 'error' && location.error && <ErrorMessage message={location.error} />}
      <button
        type="button"
        aria-label={`Update ${location.name}`}
        onClick={() => onRefetch(location.id)}
        disabled={location.status === 'loading'}
      >
        Update
      </button>
      <button
        type="button"
        aria-label={`Remove ${location.name}`}
        onClick={() => onRemove(location.id)}
      >
        Remove
      </button>
    </li>
  );
}
