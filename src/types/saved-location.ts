import type { Status } from './status';
import type { Units } from './units';
import type { Weather } from './weather';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  // per-location, chosen at search time
  units: Units;
  // cached result
  weather?: Weather;
  // per-item fetch lifecycle
  status: Status;
  error?: string;
}
