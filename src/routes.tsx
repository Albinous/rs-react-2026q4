import type { RouteObject } from 'react-router';
import { Layout } from './components/Layout';
import { RootError } from './pages/RootError';
import { CharactersPage } from './features/characters/pages/CharactersPage';
import { CharacterDetail } from './features/characters/pages/CharacterDetail';
import { AboutPage } from './pages/AboutPage';
import { NotFound } from './pages/NotFound';
import { SelectCharacterHint } from './features/characters/components/SelectCharacterHint';
import { CHARACTER_PATH } from './features/characters/paths';
import { charactersLoader } from './features/characters/loaders/characters-loader';
import { ListError } from './features/characters/components/ListError';
import { characterLoader } from './features/characters/loaders/character-loader';
import { DetailError } from './features/characters/components/DetailError';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <RootError />,
    children: [
      {
        element: <CharactersPage />,
        loader: charactersLoader,
        errorElement: <ListError />,
        children: [
          { index: true, element: <SelectCharacterHint /> },
          {
            path: CHARACTER_PATH,
            element: <CharacterDetail />,
            loader: characterLoader,
            errorElement: <DetailError />,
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
