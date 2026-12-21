import { isRouteErrorResponse, Link, useLocation, useRouteError } from 'react-router';

export function DetailError() {
  const error = useRouteError();
  const location = useLocation();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <section role="alert">
      <h3>{notFound ? 'Character not found' : 'Could not load character'}</h3>
      {!notFound && <Link to={`${location.pathname}${location.search}`}>Try again</Link>}
      <Link to={{ pathname: '/', search: location.search }}>Close</Link>
    </section>
  );
}
