import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes';
import { server } from './mocks/server';
import { delay, http, HttpResponse } from 'msw';
import { BASE_URL } from './features/characters/api/characters-api';
import { charactersPage, rick } from './mocks/fixtures';

function renderAt(path: string) {
  const user = userEvent.setup();
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return { router, user };
}

describe('routing', () => {
  it('shows the hint page on /', async () => {
    renderAt('/');
    expect(await screen.findByText('Select a character to see details')).toBeInTheDocument();
  });

  it('shows the About page on /about', async () => {
    renderAt('/about');
    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('shows the Not Found page on /abc', async () => {
    const { router, user } = renderAt('/abc');
    expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();

    const backLink = screen.getByRole('link', { name: 'Back to characters' });
    await user.click(backLink);
    expect(router.state.location.pathname).toBe('/');
    expect(await screen.findByText('Select a character to see details')).toBeInTheDocument();
  });

  it('opens the About page via the nav link', async () => {
    const { router, user } = renderAt('/');
    expect(await screen.findByText('Select a character to see details')).toBeInTheDocument();

    const aboutLink = screen.getByRole('link', { name: 'About' });
    await user.click(aboutLink);
    expect(router.state.location.pathname).toBe('/about');
    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('marks Characters as active on /character/1', async () => {
    renderAt('/character/1');
    expect(await screen.findByRole('link', { name: 'Characters' })).toHaveClass('active');
  });

  it('links to the RS School React course', async () => {
    renderAt('/about');
    expect(await screen.findByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });
});

describe('characters list', () => {
  it('links each character to its detail page keeping the query', async () => {
    renderAt('/?page=1');
    const link = await screen.findByRole('link', { name: 'Rick' });
    expect(link).toHaveAttribute('href', '/character/1?page=1');
  });

  it('shows an empty state when nothing is found', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'There is nothing here' }, { status: 404 }),
      ),
    );
    renderAt('/?page=1&search=zzzz');
    expect(await screen.findByText('No characters found')).toBeInTheDocument();
  });

  it('shows ListError and keeps the navigation on a server error', async () => {
    server.use(http.get(BASE_URL, () => new HttpResponse(null, { status: 500 })));
    renderAt('/?page=1');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
  });

  it('reloads the list after Try again', async () => {
    server.use(http.get(BASE_URL, () => new HttpResponse(null, { status: 500 }), { once: true }));
    const { user } = renderAt('/?page=1');
    await user.click(await screen.findByRole('link', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Rick' })).toBeInTheDocument();
  });
});

describe('character detail', () => {
  it('shows the character next to the list', async () => {
    renderAt('/character/1?page=1');
    expect(await screen.findByRole('heading', { name: 'Rick' })).toBeInTheDocument();
    expect(screen.getByText('Alive')).toBeInTheDocument();
  });

  it('shows not found for an invalid id', async () => {
    renderAt('/character/abc?page=1');
    expect(await screen.findByRole('heading', { name: 'Character not found' })).toBeInTheDocument();
  });

  it('closes the detail keeping the query', async () => {
    const { router, user } = renderAt('/character/1?page=1');
    await user.click(await screen.findByRole('button', { name: 'Close' }));
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toBe('?page=1');
  });

  it('shows a loading indicator while the detail loads', async () => {
    server.use(
      http.get(`${BASE_URL}/:id`, async () => {
        await delay(100);
        return HttpResponse.json(rick);
      }),
    );
    const { user } = renderAt('/?page=1');
    await user.click(await screen.findByRole('link', { name: 'Rick' }));
    expect(await screen.findByRole('status')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Rick' })).toBeInTheDocument();
  });
});

const manyPages = { ...charactersPage, info: { count: 60, pages: 3 } };

describe('pagination', () => {
  it('goes to the next page keeping search', async () => {
    server.use(http.get(BASE_URL, () => HttpResponse.json(manyPages)));
    const { router, user } = renderAt('/?page=1&search=rick');
    await user.click(await screen.findByRole('link', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2&search=rick');
  });

  it('shows Prev and hides Next on the last page', async () => {
    server.use(http.get(BASE_URL, () => HttpResponse.json(manyPages)));
    renderAt('/?page=3');
    expect(await screen.findByText('Page 3 of 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Prev' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('hides pagination when there is only one page', async () => {
    renderAt('/?page=1');
    await screen.findByRole('link', { name: 'Rick' });
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });
});

describe('search', () => {
  it('fills the search field from the URL', async () => {
    renderAt('/?page=1&search=rick');
    expect(await screen.findByRole('searchbox', { name: 'Search characters' })).toHaveValue('rick');
  });

  it('searches, resets the page to 1 and closes the detail', async () => {
    const { router, user } = renderAt('/character/1?page=2');
    await user.type(await screen.findByRole('searchbox', { name: 'Search characters' }), 'rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(router.state.location.search).toBe('?search=rick&page=1'));
    expect(router.state.location.pathname).toBe('/');
  });
});
