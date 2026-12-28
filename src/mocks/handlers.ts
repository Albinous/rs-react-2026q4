import { http, HttpResponse } from 'msw';
import { PRODUCTS_URL } from '../features/products/products-loader';
import { products } from './fixtures';

export const handlers = [http.get(PRODUCTS_URL, () => HttpResponse.json(products))];
