import { render, screen } from '@testing-library/react';
import { createMemoryRouter, data, RouterProvider } from 'react-router';
import { RootError } from './RootError';

function renderWithError(loader: () => never) {
  const router = createMemoryRouter(
    [{ path: '/', element: <p>ok</p>, loader, errorElement: <RootError /> }],
    { initialEntries: ['/'] },
  );
  render(<RouterProvider router={router} />);
}

function responseLoader(): never {
  throw data('Not found', { status: 404, statusText: 'Not Found' });
}

function crashLoader(): never {
  throw new Error('Boom');
}

describe('RootError', () => {
  it('shows the status for thrown responses', async () => {
    renderWithError(responseLoader);
    expect(await screen.findByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to products' })).toBeInTheDocument();
  });

  it('shows a generic message for other errors', async () => {
    renderWithError(crashLoader);
    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Boom')).not.toBeInTheDocument();
  });
});
