import { http, HttpResponse } from 'msw';
import { rick } from '../../../mocks/fixtures';
import { server } from '../../../mocks/server';
import { characterLoader } from './character-loader';
import { BASE_URL } from '../api/characters-api';

const load = (id: string) =>
  characterLoader({ params: { id }, request: new Request(`http://localhost/character/${id}`) });

describe('characterLoader', () => {
  it('returns the character', async () => {
    await expect(load('1')).resolves.toEqual(rick);
  });

  it.each(['abc', '0'])('throws 404 for id "%s" without calling the API', async (id) => {
    let requested = false;
    server.use(
      http.get(`${BASE_URL}/:id`, () => {
        requested = true;
        return HttpResponse.json(rick);
      }),
    );

    await expect(load(id)).rejects.toMatchObject({ init: { status: 404 } });
    expect(requested).toBe(false);
  });
  it('throws 404 when the API does not find the character', async () => {
    server.use(
      http.get(`${BASE_URL}/:id`, () =>
        HttpResponse.json({ error: 'Character not found' }, { status: 404 }),
      ),
    );
    await expect(load('999')).rejects.toMatchObject({ init: { status: 404 } });
  });

  it('rethrows other errors', async () => {
    server.use(http.get(`${BASE_URL}/:id`, () => new HttpResponse(null, { status: 500 })));
    await expect(load('1')).rejects.toMatchObject({ status: 500 });
  });
  it('throws 404 when id is missing', async () => {
    const request = new Request('http://localhost/character/');
    await expect(characterLoader({ params: {}, request })).rejects.toMatchObject({
      init: { status: 404 },
    });
  });
});
