import { http, HttpResponse } from 'msw';
import { charactersPage } from '../../../mocks/fixtures';
import { server } from '../../../mocks/server';
import { charactersLoader } from './characters-loader';
import { BASE_URL } from '../api/characters-api';

const load = (query: string) =>
  charactersLoader({ request: new Request(`http://localhost/${query}`) });

describe('charactersLoader', () => {
  it('returns characters for a valid page', async () => {
    await expect(load('?page=1')).resolves.toEqual({
      characters: charactersPage.results,
      pages: 1,
      page: 1,
      search: '',
    });
  });

  it('redirects to page 1 keeping search', async () => {
    const result = await load('?search=rick').catch((error: unknown) => error);
    if (!(result instanceof Response)) throw new Error('Expected a redirect');
    expect(result.headers.get('Location')).toBe('/?search=rick&page=1');
  });

  it('returns an empty list on 404', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'There is nothing here' }, { status: 404 }),
      ),
    );
    await expect(load('?page=1&search=zzzz')).resolves.toMatchObject({ characters: [], pages: 0 });
  });

  it('rethrows other errors', async () => {
    server.use(http.get(BASE_URL, () => new HttpResponse(null, { status: 500 })));
    await expect(load('?page=1')).rejects.toMatchObject({ status: 500 });
  });
});
