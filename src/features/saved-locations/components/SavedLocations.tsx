import type { SavedLocation } from '../../../types';
import { SavedLocationItem } from './SavedLocationItem';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
}

export function SavedLocations({ locations, onRemove, onRefetch }: SavedLocationsProps) {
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
            />
          ))}
        </ul>
      )}
    </section>
  );
}
