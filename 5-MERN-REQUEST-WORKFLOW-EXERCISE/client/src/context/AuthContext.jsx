import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getMe, loginUser, logoutUser, registerUser } from "../api/authApi";
import { setUnauthorizedHandler } from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const navigate = useNavigate();

  useEffect(() => {
    getMe({ skipAuthRedirect: true })
      .then((response) => {
        setUser(response.data.user);
        setStatus("authenticated");
      })
      .catch(() => {
        setUser(null);
        setStatus("guest");
      });
  }, []);

  const forceLogout = useCallback((message = "Session expired. Please log in again.") => {
    setUser(null);
    setStatus("guest");
    navigate("/login", { replace: true, state: { message } });
  }, [navigate]);

  useEffect(() => setUnauthorizedHandler(forceLogout), [forceLogout]);

  const login = async (email, password) => {
    const response = await loginUser({ email, password });
    setUser(response.data.user);
    setStatus("authenticated");
    return response.data;
  };

  const register = (data) => registerUser(data);

  const logout = async () => {
    try { await logoutUser(); } catch {}
    setUser(null);
    setStatus("guest");
  };

  const refresh = async () => {
    const response = await getMe();
    setUser(response.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
