import type { Status } from './status';
import type { Units } from './units';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  // per-location, chosen at search time
  units: Units;
  // cached result
  weather?: { tempC: number; code: number; fetchedAt: number };
  // per-item fetch lifecycle
  status: Status;
  error?: string;
}
