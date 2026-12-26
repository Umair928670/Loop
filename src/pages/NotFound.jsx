import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <section className="card pad stack">
      <h1>Page not found</h1>
      <Link className="accent" to="/">
        Back to Home
      </Link>
    </section>
  );
}
