import { Link, useLocation, useRouteError } from 'react-router';

export function ListError() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : 'Something went wrong';
  const location = useLocation();

  return (
    <section role="alert">
      <h2>Could not load characters</h2>
      <p>{message}</p>
      <Link to={`${location.pathname}${location.search}`}>Try again</Link>
    </section>
  );
}
