import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router";

export default function DashboardPage() {
  const { user, refresh, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="container">
      <div className="card">
        <h1>{user?.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}</h1>
        <dl className="details-grid">
          <dt>Name</dt><dd>{user?.name}</dd>
          <dt>Email</dt><dd>{user?.email}</dd>
          <dt>Age</dt><dd>{user?.age}</dd>
          <dt>Role</dt><dd>{user?.role}</dd>
        </dl>
        <div className="actions">
          <Link className="button" to="/requests">Requests</Link>
          <button className="button secondary" type="button" onClick={refresh}>Reload profile</button>
          <button className="button danger" type="button" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </main>
  );
}
