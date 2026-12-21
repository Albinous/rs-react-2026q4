import {
  generatePath,
  Link,
  matchPath,
  Outlet,
  useLoaderData,
  useLocation,
  useNavigation,
} from 'react-router';
import type { charactersLoader } from '../loaders/characters-loader';
import { CHARACTER_PATH } from '../paths';

export function CharactersPage() {
  const { characters } = useLoaderData<typeof charactersLoader>();
  const location = useLocation();

  const navigation = useNavigation();
  const isDetailLoading =
    navigation.state === 'loading' &&
    matchPath(CHARACTER_PATH, navigation.location.pathname) !== null;

  return (
    <section>
      <h2>Characters</h2>
      {characters.length === 0 ? (
        <p>No characters found</p>
      ) : (
        <ul>
          {characters.map((character) => (
            <li key={character.id}>
              <Link
                to={{
                  pathname: generatePath(CHARACTER_PATH, { id: String(character.id) }),
                  search: location.search,
                }}
              >
                {character.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {isDetailLoading ? <output>Loading character…</output> : <Outlet />}
    </section>
  );
}
