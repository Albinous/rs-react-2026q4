import type { Units } from './units';
import type { Weather } from './weather';

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | {
      status: 'success';
      name: string;
      latitude: number;
      longitude: number;
      weather: Weather;
      units: Units;
    }
  | { status: 'error'; message: string };

export type SearchResult = Extract<SearchState, { status: 'success' | 'error' }>;

export interface SearchQuery {
  name: string;
  units: Units;
}
