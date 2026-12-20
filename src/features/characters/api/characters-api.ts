import { ApiError } from '../../../utils/ApiError';
import { isCharacter, isCharactersResponse } from '../guards';
import type { Character, CharactersResponse } from '../types';

export const BASE_URL = 'https://rickandmortyapi.com/api/character';
export const INVALID_RESPONSE_MESSAGE = 'Unexpected response from the server';

async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  const data: unknown = await response.json();

  return data;
}

export async function getCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (search) {
    params.append('name', search);
  }

  const url = `${BASE_URL}?${params}`;

  const data = await fetchJson(url, signal);

  if (!isCharactersResponse(data)) {
    throw new Error(INVALID_RESPONSE_MESSAGE);
  }

  return data;
}

export async function getCharacter(id: number, signal?: AbortSignal): Promise<Character> {
  const url = `${BASE_URL}/${id}`;

  const data = await fetchJson(url, signal);

  if (!isCharacter(data)) {
    throw new Error(INVALID_RESPONSE_MESSAGE);
  }

  return data;
}
