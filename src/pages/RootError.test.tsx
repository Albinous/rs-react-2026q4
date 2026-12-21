import type React from 'react';
import { createMemoryRouter, data, RouterProvider } from 'react-router';
import { RootError } from './RootError';
import { render, screen } from '@testing-library/react';

function renderWithError(element: React.ReactNode, loader?: () => unknown) {
  const router = createMemoryRouter([
    {
      path: '/',
      element,
      loader,
      errorElement: <RootError />,
    },
  ]);
  render(<RouterProvider router={router} />);
}

function Boom(): never {
  throw new Error('Boom');
}

function notFoundLoader(): never {
  throw data('Not found', { status: 404 });
}

function unknownErrorLoader(): never {
  // oxlint-disable-next-line no-throw-literal -- intentional: covers the non-Error branch of RootError
  throw 'oops';
}

describe('RootError', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the error message and a link home for thrown errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithError(<Boom />);

    expect(await screen.findByText('Boom')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Main Page' })).toBeInTheDocument();
  });

  it('shows the status and message for thrown responses', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithError(<p>ok</p>, notFoundLoader);

    expect(await screen.findByRole('heading', { name: /404/u })).toBeInTheDocument();
    expect(screen.getByText('Not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Main Page' })).toBeInTheDocument();
  });

  it('shows unknown error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithError(<p>ok</p>, unknownErrorLoader);

    expect(await screen.findByRole('heading', { name: 'Unknown Error' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Main Page' })).toBeInTheDocument();
  });
});
