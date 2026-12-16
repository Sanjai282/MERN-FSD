import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function PublicOnlyRoute({ children }) {
  const { status } = useAuth();
  if (status === "loading") return <div className="loading">Loading...</div>;
  if (status === "authenticated") return <Navigate to="/dashboard" replace />;
  return children;
}
