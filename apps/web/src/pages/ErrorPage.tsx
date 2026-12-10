import { Link, useRouteError } from 'react-router';
import { pageClass } from '../components/ui/page';

export function ErrorPage() {
  const error = useRouteError();
  console.error(error);

  return (
    <main className={`${pageClass} content-start gap-4`}>
      <title>Something went wrong | Filip Liljenberg</title>
      <h1>Something went wrong</h1>
      <p>
        Reload the page or go back to the <Link to="/">home page</Link>.
      </p>
    </main>
  );
}
