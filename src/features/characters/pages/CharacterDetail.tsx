import { useLoaderData, useLocation, useNavigate } from 'react-router';
import type { characterLoader } from '../loaders/character-loader';

export function CharacterDetail() {
  const character = useLoaderData<typeof characterLoader>();
  const navigate = useNavigate();
  const { search } = useLocation();

  return (
    <article aria-label="Character details">
      <button type="button" aria-label="Close" onClick={() => navigate({ pathname: '/', search })}>
        ✕
      </button>
      <img src={character.image} alt={character.name} width={200} />
      <h3>{character.name}</h3>
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
      </dl>
    </article>
  );
}
