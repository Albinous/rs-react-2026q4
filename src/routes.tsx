import type { RouteObject } from 'react-router';
import { Layout } from './components/Layout';
import { RootError } from './pages/RootError';
import { CharactersPage } from './features/characters/pages/CharactersPage';
import { CharacterDetail } from './features/characters/pages/CharacterDetail';
import { AboutPage } from './pages/AboutPage';
import { NotFound } from './pages/NotFound';
import { SelectCharacterHint } from './features/characters/components/SelectCharacterHint';
import { CHARACTER_PATH } from './features/characters/paths';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <RootError />,
    children: [
      {
        element: <CharactersPage />,
        children: [
          { index: true, element: <SelectCharacterHint /> },
          {
            path: CHARACTER_PATH,
            element: <CharacterDetail />,
          },
        ],
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];
