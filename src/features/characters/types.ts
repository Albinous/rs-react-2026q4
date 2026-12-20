export const CHARACTER_STATUSES = ['Alive', 'Dead', 'unknown'] as const;
export type CharacterStatus = (typeof CHARACTER_STATUSES)[number];

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  gender: string;
  image: string;
}

export type CharacterListItem = Pick<Character, 'id' | 'name' | 'image'>;

export interface CharactersResponse {
  info: CharactersInfo;
  results: CharacterListItem[];
}

export interface CharactersInfo {
  count: number;
  pages: number;
}
