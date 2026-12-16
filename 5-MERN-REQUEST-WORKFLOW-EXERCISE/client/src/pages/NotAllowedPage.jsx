import { Link } from "react-router";

export default function NotAllowedPage() {
  return (
    <main className="container">
      <div className="card"><h1>Not allowed</h1><Link className="button" to="/dashboard">Back to dashboard</Link></div>
    </main>
  );
}
