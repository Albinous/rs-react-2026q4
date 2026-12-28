import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { PRODUCTS_URL } from '../features/products/products-loader';
import { backpack } from '../mocks/fixtures';
import { server } from '../mocks/server';
import { renderApp } from '../test/render-app';
import { THEME_STORAGE_KEY } from '../features/theme/theme-context';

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

  it('reloads products after Try again', async () => {
    server.use(
      http.get(PRODUCTS_URL, () => new HttpResponse(null, { status: 500 }), { once: true }),
    );
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('article', { name: 'Backpack' })).toBeInTheDocument();
  });
});

describe('cart summary', () => {
  it('shows count and total from the store', async () => {
    renderApp('/cart', { cart: { items: [{ ...backpack, quantity: 2 }] } });
    expect(await screen.findByRole('link', { name: 'Cart: 2 items, $219.90' })).toBeInTheDocument();
  });
});

describe('cart page', () => {
  const cart = { items: [{ ...backpack, quantity: 1 }] };

  it('shows an empty state', async () => {
    renderApp('/cart');
    expect(await screen.findByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('changes quantity and removes an item', async () => {
    const { user } = renderApp('/cart', { cart });
    await user.click(await screen.findByRole('button', { name: 'Increase Backpack' }));
    expect(screen.getByRole('status', { name: 'Quantity of Backpack' })).toHaveTextContent('2');
    expect(screen.getByText('Total: $219.90')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove Backpack' }));
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('decreases the quantity and disables minus at 1', async () => {
    const { user } = renderApp('/cart', { cart: { items: [{ ...backpack, quantity: 2 }] } });
    await user.click(await screen.findByRole('button', { name: 'Decrease Backpack' }));
    expect(screen.getByRole('status', { name: 'Quantity of Backpack' })).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Decrease Backpack' })).toBeDisabled();
  });
});

describe('theme', () => {
  it('toggles the theme and saves it', async () => {
    const { user } = renderApp('/cart');
    await user.click(await screen.findByRole('button', { name: 'Switch to dark theme' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});

describe('routing', () => {
  it('shows the 404 page', async () => {
    renderApp('/abc');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
