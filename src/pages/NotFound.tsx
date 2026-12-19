import { Link } from 'react-router';

export function NotFound() {
  return (
    <section>
      <h2>Not found</h2>
      <Link to="/">Back to characters</Link>
    </section>
  );
}
