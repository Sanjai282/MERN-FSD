import { useAuth } from "../context/AuthContext";
import NotAllowedPage from "../pages/NotAllowedPage.jsx";

export default function RoleRoute({ role, children }) {
  const { user } = useAuth();
  return user?.role === role ? children : <NotAllowedPage />;
}
