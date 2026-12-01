import { Link, useRouteError } from 'react-router';

export function ErrorPage() {
  const error = useRouteError();
  console.error(error);

  return (
    <main className="page">
      <title>Something went wrong | Filip Liljenberg</title>
      <h1>Something went wrong</h1>
      <p>
        Reload the page or go back to the <Link to="/">home page</Link>.
      </p>
    </main>
  );
}
