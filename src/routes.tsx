import type { RouteObject } from 'react-router';
import { Layout } from './components/Layout';
import { RootError } from './pages/RootError';
import { CharactersPage } from './features/characters/pages/CharactersPage';
import { CharacterDetail } from './features/characters/pages/CharacterDetail';
import { AboutPage } from './pages/AboutPage';
import { NotFound } from './pages/NotFound';
import { SelectCharacterHint } from './features/characters/components/SelectCharacterHint';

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
            path: 'character/:id',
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
