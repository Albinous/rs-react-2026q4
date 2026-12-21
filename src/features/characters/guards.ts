import { isObject } from '../../utils/is-object';
import {
  CHARACTER_STATUSES,
  type Character,
  type CharacterListItem,
  type CharactersInfo,
  type CharactersResponse,
} from './types';

export function isCharacterListItem(value: unknown): value is CharacterListItem {
  if (!isObject(value)) return false;

  const hasId = 'id' in value && typeof value.id === 'number';
  const hasName = 'name' in value && typeof value.name === 'string';
  const hasImage = 'image' in value && typeof value.image === 'string';

  return hasId && hasName && hasImage;
}

export function isCharacter(value: unknown): value is Character {
  if (!isCharacterListItem(value)) return false;

  const hasStatus =
    'status' in value && CHARACTER_STATUSES.some((status) => value.status === status);
  const hasSpecies = 'species' in value && typeof value.species === 'string';
  const hasGender = 'gender' in value && typeof value.gender === 'string';

  return hasStatus && hasSpecies && hasGender;
}

export function isCharacterInfo(value: unknown): value is CharactersInfo {
  if (!isObject(value)) return false;

  const hasCount = 'count' in value && typeof value.count === 'number';
  const hasPages = 'pages' in value && typeof value.pages === 'number';

  return hasCount && hasPages;
}

export function isCharactersResponse(value: unknown): value is CharactersResponse {
  if (!isObject(value)) return false;

  const hasInfo = 'info' in value && isCharacterInfo(value.info);
  const hasResults =
    'results' in value && Array.isArray(value.results) && value.results.every(isCharacterListItem);

  return hasInfo && hasResults;
}
