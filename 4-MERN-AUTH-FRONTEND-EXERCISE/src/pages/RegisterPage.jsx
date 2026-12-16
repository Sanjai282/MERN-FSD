import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import {
  validateAge,
  validateEmail,
  validateName,
  validatePassword,
} from "../utils/validators";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [serverList, setServerList] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false); // stops double clicks before React re-renders

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy.current) return;

    const errors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      age: validateAge(form.age),
    };
    setFieldErrors(errors);
    setServerError("");
    setServerList([]);

    if (Object.values(errors).some(Boolean)) return; // no request sent

    busy.current = true;
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: Number(form.age),
      });
      navigate("/login", {
        replace: true,
        state: { message: "Registration successful. Please log in." },
      });
    } catch (err) {
      if (!err.response) {
        setServerError("Cannot reach the server. Please try again.");
      } else {
        setServerError(err.response.data?.message || "Something went wrong.");
        setServerList(err.response.data?.errors || []);
      }
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h1>Register</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} />
        </label>
        {fieldErrors.name && <p className="error">{fieldErrors.name}</p>}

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

        <label>
          Age
          <input name="age" value={form.age} onChange={handleChange} />
        </label>
        {fieldErrors.age && <p className="error">{fieldErrors.age}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Please wait..." : "Register"}
        </button>
      </form>

      {serverError && <p className="error">{serverError}</p>}
      {serverList.length > 0 && (
        <ul className="error">
          {serverList.map((item, i) => (
            <li key={i}>{typeof item === "string" ? item : item.message}</li>
          ))}
        </ul>
      )}

      <p>
        Already registered? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}