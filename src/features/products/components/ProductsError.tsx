import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router';

export function ProductsError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const status = isRouteErrorResponse(error) ? error.status : undefined;

  return (
    <section role="alert">
      <h1>Could not load products</h1>
      {status !== undefined && <p>The server responded with {status}</p>}
      <button
        type="button"
        disabled={revalidator.state === 'loading'}
        onClick={() => void revalidator.revalidate()}
      >
        Try again
      </button>
    </section>
  );
}
