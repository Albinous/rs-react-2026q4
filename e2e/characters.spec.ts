import { expect, test, type Page } from '@playwright/test';

const NO_RESULTS_SEARCH = 'zzzz';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  image: '/favicon.svg',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
};
const morty = {
  id: 2,
  name: 'Morty Smith',
  image: '/favicon.svg',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
};

async function mockApi(page: Page) {
  await page.route(/rickandmortyapi\.com\/api\/character/u, (route) => {
    const url = new URL(route.request().url());
    const id = /\/character\/(\d+)$/u.exec(url.pathname)?.[1];

    if (id) {
      const character = [rick, morty].find((item) => String(item.id) === id);
      return character
        ? route.fulfill({ json: character })
        : route.fulfill({ status: 404, json: { error: 'Character not found' } });
    }
    if (url.searchParams.get('name') === NO_RESULTS_SEARCH) {
      return route.fulfill({ status: 404, json: { error: 'There is nothing here' } });
    }
    const results = url.searchParams.get('page') === '2' ? [morty] : [rick];
    return route.fulfill({ json: { info: { count: 2, pages: 2 }, results } });
  });
}

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('paginates through the list', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\?page=1/u);
  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2/u);
  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();
});

test('opens and closes the detail', async ({ page }) => {
  await page.goto('/?page=1');
  await page.getByRole('link', { name: 'Rick Sanchez' }).click();
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page).toHaveURL(/\/character\/1\?page=1/u);
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeHidden();
  await expect(page).toHaveURL(/\/\?page=1$/u);
});

test('searches and shows an empty state', async ({ page }) => {
  await page.goto('/?page=1');
  await page.getByRole('searchbox', { name: 'Search characters' }).fill(NO_RESULTS_SEARCH);
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/search=zzzz/u);
  await expect(page.getByText('No characters found')).toBeVisible();
});

test('shows the 404 page for an unknown route', async ({ page }) => {
  await page.goto('/unknown');
  await expect(page.getByRole('heading', { name: 'Not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to characters' }).click();
  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});
