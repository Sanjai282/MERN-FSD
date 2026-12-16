import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { validateEmail } from "../utils/validators";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Message from register ("Registration successful...") or from the 401 interceptor
  const [success, setSuccess] = useState(location.state?.message || "");
  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy.current) return;

    const errors = {
      email: validateEmail(form.email),
      password: form.password ? "" : "Password is required",
    };
    setFieldErrors(errors);
    setServerError("");
    setSuccess("");

    if (Object.values(errors).some(Boolean)) return;

    busy.current = true;
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (!err.response) {
        setServerError("Cannot reach the server. Please try again.");
      } else {
        setServerError(err.response.data?.message || "Login failed.");
      }
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h1>Login</h1>

      {success && <p className="success">{success}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <label>
          Email
          <input name="email" value={form.email} onChange={handleChange} />
        </label>
        {fieldErrors.email && <p className="error">{fieldErrors.email}</p>}

        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
          />
        </label>
        {fieldErrors.password && <p className="error">{fieldErrors.password}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Please wait..." : "Login"}
        </button>
      </form>

      {serverError && <p className="error">{serverError}</p>}

      <p>
        No account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}