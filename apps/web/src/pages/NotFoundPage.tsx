import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main className="page">
      <title>Page not found | Filip Liljenberg</title>
      <h1>Page not found</h1>
      <p>
        <Link to="/">Back to home</Link>
      </p>
    </main>
  );
}
