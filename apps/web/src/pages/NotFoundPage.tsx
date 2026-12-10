import { Link } from 'react-router';
import { pageClass } from '../components/ui/page';

export function NotFoundPage() {
  return (
    <main className={`${pageClass} content-start gap-4`}>
      <title>Page not found | Filip Liljenberg</title>
      <h1>Page not found</h1>
      <p>
        <Link to="/">Back to home</Link>
      </p>
    </main>
  );
}
