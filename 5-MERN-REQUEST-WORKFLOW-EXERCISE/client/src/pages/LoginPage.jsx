import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(location.state?.message || "");
  const [errors, setErrors] = useState([]);

  const submit = async (event) => {
    event.preventDefault();
    setError(""); setErrors([]);
    try {
      await login(form.email, form.password);
      navigate("/dashboard", { replace: true });
    } catch (caught) {
      setError(caught.response?.data?.message || "Cannot reach the server. Please try again.");
      setErrors(caught.response?.data?.errors || []);
    }
  };

  return (
    <main className="auth-page">
      <form className="card form" onSubmit={submit}>
        <h1>Login</h1>
        <Message type="error" message={error} errors={errors} />
        <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
        <button className="button" type="submit">Login</button>
        <p>No account? <Link to="/register">Register</Link></p>
      </form>
    </main>
  );
}
