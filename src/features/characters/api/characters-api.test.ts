import { http, HttpResponse } from 'msw';
import { charactersPage, rick } from '../../../mocks/fixtures';
import { server } from '../../../mocks/server';
import { BASE_URL, getCharacter, getCharacters, INVALID_RESPONSE_MESSAGE } from './characters-api';
import { ApiError } from '../../../utils/ApiError';

let requestUrl: URL | undefined;

describe('getCharacters', () => {
  beforeEach(() => {
    requestUrl = undefined;
    server.use(
      http.get(BASE_URL, ({ request }) => {
        requestUrl = new URL(request.url);
        return HttpResponse.json(charactersPage);
      }),
    );
  });
  it('returns characters for a successful response', async () => {
    const data = await getCharacters(1, 'Rick');
    expect(data).toEqual(charactersPage);
  });
  it('sends page and omits name when search is empty', async () => {
    await getCharacters(2, '');
    expect(requestUrl?.searchParams.get('page')).toBe('2');
    expect(requestUrl?.searchParams.get('name')).toBeNull();
  });
  it('sends name when search is not empty', async () => {
    await getCharacters(2, 'rick');
    expect(requestUrl?.searchParams.get('page')).toBe('2');
    expect(requestUrl?.searchParams.get('name')).toBe('rick');
  });
  it('throws ApiError with status 404 when nothing is found', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'There is nothing here' }, { status: 404 }),
      ),
    );
    const error = await getCharacters(2, 'qwerty').catch((apiError: unknown) => apiError);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404 });
  });
  it('throws ApiError with status 500 on a server error', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'Internal Server Error' }, { status: 500 }),
      ),
    );
    const error = await getCharacters(2, '').catch((apiError: unknown) => apiError);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 500 });
  });
  it('throws when the response has an unexpected shape', async () => {
    server.use(http.get(BASE_URL, () => HttpResponse.json({ foo: 1 })));
    const error = await getCharacters(2, 'qwerty').catch((apiError: unknown) => apiError);
    expect(error).toMatchObject({ message: INVALID_RESPONSE_MESSAGE });
  });
});

describe('getCharacter', () => {
  it('returns the character for a successful response', async () => {
    const data = await getCharacter(1);
    expect(data).toEqual(rick);
  });
  it('throws ApiError with status 404 when the character does not exist', async () => {
    server.use(
      http.get(`${BASE_URL}/1`, () =>
        HttpResponse.json({ error: 'The character does not exist' }, { status: 404 }),
      ),
    );
    const error = await getCharacter(1).catch((apiError: unknown) => apiError);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404 });
  });
  it('throws when the response has an unexpected shape', async () => {
    server.use(http.get(`${BASE_URL}/1`, () => HttpResponse.json({ foo: 1 })));
    const error = await getCharacter(1).catch((apiError: unknown) => apiError);

    expect(error).toMatchObject({ message: INVALID_RESPONSE_MESSAGE });
  });
});
