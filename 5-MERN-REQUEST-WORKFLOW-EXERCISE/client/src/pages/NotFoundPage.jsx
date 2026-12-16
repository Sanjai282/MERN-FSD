import { Link } from "react-router";

export default function NotFoundPage({ request = false }) {
  return (
    <main className="container">
      <div className="card">
        <h1>{request ? "Request not found" : "Page not found"}</h1>
        <Link className="button" to={request ? "/requests" : "/"}>{request ? "Back to requests" : "Go to home"}</Link>
      </div>
    </main>
  );
}
