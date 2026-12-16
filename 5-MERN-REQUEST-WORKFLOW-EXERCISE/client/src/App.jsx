import { BrowserRouter, Navigate, Route, Routes, Link } from "react-router";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import RoleRoute from "./components/RoleRoute";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import RequestsPage from "./pages/RequestsPage";
import RequestNewPage from "./pages/RequestNewPage";
import RequestDetailPage from "./pages/RequestDetailPage";
import NotFoundPage from "./pages/NotFoundPage";

function NavigateToHome() {
  const { status } = useAuth();
  if (status === "loading") return <div className="loading">Loading...</div>;
  return <Navigate to={status === "authenticated" ? "/dashboard" : "/login"} replace />;
}

function AppRoutes() {
  const { status, logout } = useAuth();
  const handleLogout = async () => {
    await logout();
    window.location.assign("/login");
  };

  return (
    <>
      {status === "authenticated" && (
        <nav className="nav">
          <Link to="/dashboard">Loan Workflow</Link>
          <div><Link to="/requests">Requests</Link><button type="button" onClick={handleLogout}>Logout</button></div>
        </nav>
      )}
      <Routes>
        <Route path="/" element={<NavigateToHome />} />
        <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
        <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/requests" element={<ProtectedRoute><RequestsPage /></ProtectedRoute>} />
        <Route path="/requests/new" element={<ProtectedRoute><RoleRoute role="USER"><RequestNewPage /></RoleRoute></ProtectedRoute>} />
        <Route path="/requests/:id" element={<ProtectedRoute><RequestDetailPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
