import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

function BackHomeLink() {
  return <Link to="/">Back to Main Page</Link>;
}

export function RootError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <section role="alert">
        <h2>
          {error.status} {error.statusText}
        </h2>
        {typeof error.data === 'string' && <p>{error.data}</p>}
        <BackHomeLink />
      </section>
    );
  } else if (error instanceof Error) {
    return (
      <section role="alert">
        <h2>Error</h2>
        <p>{error.message}</p>
        <BackHomeLink />
      </section>
    );
  }

  return (
    <section role="alert">
      <h2>Unknown Error</h2>
      <BackHomeLink />
    </section>
  );
}
