import type { Character, CharactersResponse } from '../features/characters/types';

export const rick = {
  id: 1,
  name: 'Rick',
  image: 'rick.png',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
} satisfies Character;
export const charactersPage = {
  info: { count: 1, pages: 1 },
  results: [rick],
} satisfies CharactersResponse;
