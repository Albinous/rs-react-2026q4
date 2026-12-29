import { data } from 'react-router';
import { isProductArray } from './guards';

export const PRODUCTS_URL = 'https://fakestoreapi.com/products';

export async function productsLoader({ request }: { request: Request }) {
  const response = await fetch(PRODUCTS_URL, { signal: request.signal });

  if (!response.ok) {
    throw data('Failed to load products', { status: response.status });
  }

  const json: unknown = await response.json();

  if (!isProductArray(json)) {
    throw data('Unexpected response from the server', { status: 502 });
  }

  return { products: json };
}
