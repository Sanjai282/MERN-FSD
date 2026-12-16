import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user, logout, refresh } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const heading = user?.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard";

  const handleLogout = async () => {
    setBusy(true);
    await logout();
    navigate("/login", { replace: true });
  };

  const handleReload = async () => {
    setError("");
    try {
      await refresh();
    } catch (err) {
      // A 401 is already handled by the interceptor (it logs out and redirects)
      if (!err.response) {
        setError("Cannot reach the server. Please try again.");
      } else if (err.response.status !== 401) {
        setError(err.response.data?.message || "Something went wrong.");
      }
    }
  };

  return (
    <div className="card">
      <h1>{heading}</h1>
      <p><strong>Name:</strong> {user?.name}</p>
      <p><strong>Email:</strong> {user?.email}</p>
      <p><strong>Age:</strong> {user?.age}</p>
      <p><strong>Role:</strong> {user?.role}</p>

      <button onClick={handleReload}>Reload profile</button>
      <button onClick={handleLogout} disabled={busy}>
        {busy ? "Logging out..." : "Logout"}
      </button>

      {error && <p className="error">{error}</p>}
    </div>
  );
}