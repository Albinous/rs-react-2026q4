import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function RootError() {
  const error = useRouteError();
  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong';

  return (
    <section role="alert">
      <h1>{title}</h1>
      <p>Please try again later.</p>
      <Link to="/">Back to products</Link>
    </section>
  );
}
