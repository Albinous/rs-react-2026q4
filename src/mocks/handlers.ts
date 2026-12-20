import { http, HttpResponse } from 'msw';
import { charactersPage, rick } from './fixtures';
import { BASE_URL } from '../features/characters/api/characters-api';

export const handlers = [
  http.get(BASE_URL, () => HttpResponse.json(charactersPage)),
  http.get(`${BASE_URL}/:id`, () => HttpResponse.json(rick)),
];
