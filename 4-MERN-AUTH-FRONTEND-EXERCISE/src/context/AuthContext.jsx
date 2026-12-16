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
    let cancelled = false;

    getMe({ skipAuthRedirect: true })
      .then((res) => {
        if (cancelled) return;
        setUser(res.data?.user ?? res.data?.data);
        setStatus("authenticated");
      })
      .catch(() => {
        if (cancelled) return;
        setUser(null);
        setStatus("guest");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const forceLogout = useCallback(
    (message) => {
      setUser(null);
      setStatus("guest");
      navigate("/login", { replace: true, state: { message } });
    },
    [navigate]
  );

  useEffect(() => {
    setUnauthorizedHandler(() =>
      forceLogout("Session expired. Please log in again.")
    );
  }, [forceLogout]);

  const login = async (email, password) => {
    const res = await loginUser({ email, password });
    setUser(res.data?.user ?? res.data?.data);
    setStatus("authenticated");
  };

  const register = (data) => registerUser(data);

  const logout = async () => {
    try {
      await logoutUser();
    } catch {

    }
    setUser(null);
    setStatus("guest");
  };

  const refresh = async () => {
    const res = await getMe();
    setUser(res.data?.user ?? res.data?.data);
  };

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}