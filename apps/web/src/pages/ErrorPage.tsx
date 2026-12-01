import { Link, useRouteError } from 'react-router';

export function ErrorPage() {
  const error = useRouteError();
  console.error(error);

  return (
    <main className="page">
      <h1>Något gick fel</h1>
      <p>
        Ladda om sidan eller gå <Link to="/">till startsidan</Link>.
      </p>
    </main>
  );
}
