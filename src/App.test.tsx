import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { ErrorBoundary } from './components';

const geocoding = { results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }] };
const forecast = { current: { temperature_2m: 10, weather_code: 0 } };

function mockFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      const body = url.includes('geocoding') ? geocoding : forecast;
      return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
    }),
  );
}

beforeEach(() => {
  localStorage.clear();
  mockFetch();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App: search and saved locations', () => {
  it('searches a city and shows its weather', async () => {
    render(<App />);
    await userEvent.type(screen.getByRole('textbox'), 'London');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();
  });

  it('saves, refetches and removes a city', async () => {
    render(<App />);
    await userEvent.type(screen.getByRole('textbox'), 'London');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getAllByRole('heading', { name: 'London' })).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'Update London' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Update London' })).toBeEnabled();
    });

    expect(screen.getAllByRole('heading', { name: 'London' })).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'Remove London' }));
    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
  });
});

describe('App: errors', () => {
  it('shows an error when the city is not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({}), { status: 200 }))),
    );

    render(<App />);

    await userEvent.type(screen.getByRole('textbox'), 'qwertyxyz');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
  });
  it('shows a network error when there is no internet connection', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    );

    render(<App />);

    await userEvent.type(screen.getByRole('textbox'), 'London');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No internet connection. Check your network and try again.',
    );
  });

  describe('App: error boundary', () => {
    it('shows a fallback on crash and recovers after Try again', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      render(
        <ErrorBoundary>
          <App />
        </ErrorBoundary>,
      );

      await userEvent.click(screen.getByRole('button', { name: /crash/iu }));
      expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');

      await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });
  });
});
