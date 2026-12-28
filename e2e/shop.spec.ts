import { expect, test } from '@playwright/test';

const products = [
  { id: 1, title: 'Backpack', price: 109.95, category: "men's clothing", image: '/favicon.svg' },
  { id: 2, title: 'T-shirt', price: 22.3, category: "men's clothing", image: '/favicon.svg' },
];

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({ json: products }),
  );
});

test('adds a product to the cart', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('article', { name: 'Backpack' });
  await card.getByRole('button', { name: 'Add to cart' }).click();
  await expect(card.getByRole('button', { name: 'In cart' })).toBeDisabled();
  await expect(page.getByRole('link', { name: /Cart: 1 items/u })).toBeVisible();
});

test('changes the quantity in the cart', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Backpack' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await page.getByRole('button', { name: 'Increase Backpack' }).click();
  await expect(page.getByRole('status', { name: 'Quantity of Backpack' })).toHaveText('2');
  await expect(page.getByText('Total: $219.90')).toBeVisible();
});

test('keeps the cart across navigation and reload', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('article', { name: 'Backpack' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('listitem', { name: 'Backpack' })).toBeVisible();
  await page.getByRole('link', { name: 'Products', exact: true }).click();
  await expect(
    page.getByRole('article', { name: 'Backpack' }).getByRole('button', { name: 'In cart' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link', { name: /Cart: 1 items/u })).toBeVisible();
});

test('toggles the theme and keeps it after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
