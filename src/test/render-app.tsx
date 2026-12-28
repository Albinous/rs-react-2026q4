import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { makeStore, type RootState } from '../app/store';
import { routes } from '../app/routes';
import { Provider } from 'react-redux';
import { ThemeProvider } from '../features/theme/theme-context';

export function renderApp(path = '/', preloadedState?: Partial<RootState>) {
  const store = makeStore(preloadedState);
  const router = createMemoryRouter(routes, { initialEntries: [path] });

  render(
    <ThemeProvider>
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    </ThemeProvider>,
  );

  return { store, router, user: userEvent.setup() };
}
