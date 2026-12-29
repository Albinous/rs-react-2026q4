import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router';

export function ProductsError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const status = isRouteErrorResponse(error) ? error.status : undefined;

  return (
    <section className="message message--error" role="alert">
      <h1 className="message__title">Could not load products</h1>
      {status !== undefined && <p className="message__text">The server responded with {status}</p>}
      <button
        type="button"
        className="message__action"
        disabled={revalidator.state === 'loading'}
        onClick={() => void revalidator.revalidate()}
      >
        Try again
      </button>
    </section>
  );
}
