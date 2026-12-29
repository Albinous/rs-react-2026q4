import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function RootError() {
  const error = useRouteError();
  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong';

  return (
    <section className="message message--error" role="alert">
      <h1 className="message__title">{title}</h1>
      <p className="message__text">Please try again later.</p>
      <Link to="/" className="message__action">
        Back to products
      </Link>
    </section>
  );
}
