import type { SavedLocation, Weather } from '../../../types';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: Weather) => void;
  onRefetchError: (id: string, message: string) => void;
}

export function SavedLocations({
  locations,
  onRemove,
  onRefetch,
  onRefetchSuccess,
  onRefetchError,
}: SavedLocationsProps) {
  return (
    <section className="saved-locations">
      <h2>Saved Locations</h2>
      {locations.length === 0 ? (
        <span>No saved locations yet</span>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRemove={onRemove}
              onRefetch={onRefetch}
              onRefetchSuccess={onRefetchSuccess}
              onRefetchError={onRefetchError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
