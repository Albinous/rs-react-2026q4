import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { PRODUCTS_URL } from '../features/products/products-loader';
import { backpack } from '../mocks/fixtures';
import { server } from '../mocks/server';
import { renderApp } from '../test/render-app';

describe('products page', () => {
  it('adds a product to the cart and updates the summary', async () => {
    const { user } = renderApp('/');
    const card = await screen.findByRole('article', { name: 'Backpack' });
    await user.click(within(card).getByRole('button', { name: 'Add to cart' }));
    expect(within(card).getByRole('button', { name: 'In cart' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Cart: 1 items, $109.95' })).toBeInTheDocument();
  });

  it('shows an error and keeps the header when the API fails', async () => {
    server.use(http.get(PRODUCTS_URL, () => new HttpResponse(null, { status: 500 })));
    renderApp('/');
    expect(await screen.findByRole('alert')).toHaveTextContent('500');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Products' })).toBeInTheDocument();
  });
});

describe('cart summary', () => {
  it('shows count and total from the store', async () => {
    renderApp('/cart', { cart: { items: [{ ...backpack, quantity: 2 }] } });
    expect(await screen.findByRole('link', { name: 'Cart: 2 items, $219.90' })).toBeInTheDocument();
  });
});
