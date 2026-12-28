import { http, HttpResponse } from 'msw';
import { products } from '../../mocks/fixtures';
import { server } from '../../mocks/server';
import { PRODUCTS_URL, productsLoader } from './products-loader';

const load = () => productsLoader({ request: new Request('http://localhost/') });

describe('productsLoader', () => {
  it('returns products', async () => {
    await expect(load()).resolves.toEqual({ products });
  });

  it('throws the response status when the API fails', async () => {
    server.use(http.get(PRODUCTS_URL, () => new HttpResponse(null, { status: 500 })));
    await expect(load()).rejects.toMatchObject({ init: { status: 500 } });
  });

  it('throws 502 on an unexpected response', async () => {
    server.use(http.get(PRODUCTS_URL, () => HttpResponse.json([{ id: 'x' }])));
    await expect(load()).rejects.toMatchObject({ init: { status: 502 } });
  });

  it('rejects with a TypeError when the network fails', async () => {
    server.use(http.get(PRODUCTS_URL, () => HttpResponse.error()));
    await expect(load()).rejects.toBeInstanceOf(TypeError);
  });
});
