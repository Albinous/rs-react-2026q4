import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './routes';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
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
    const router = renderAt('/abc');
    expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();

    const backLink = screen.getByRole('link', { name: 'Back to characters' });
    await userEvent.click(backLink);
    expect(router.state.location.pathname).toBe('/');
    expect(await screen.findByText('Select a character to see details')).toBeInTheDocument();
  });

  it('opens the About page via the nav link', async () => {
    const router = renderAt('/');
    expect(await screen.findByText('Select a character to see details')).toBeInTheDocument();

    const aboutLink = screen.getByRole('link', { name: 'About' });
    await userEvent.click(aboutLink);
    expect(router.state.location.pathname).toBe('/about');
    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});
