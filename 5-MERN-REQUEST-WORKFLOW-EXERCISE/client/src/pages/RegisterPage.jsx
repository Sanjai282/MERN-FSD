import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message.jsx";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [error, setError] = useState("");
  const [errors, setErrors] = useState([]);

  const submit = async (event) => {
    event.preventDefault();
    setError(""); setErrors([]);
    try {
      await register({ ...form, age: Number(form.age) });
      navigate("/dashboard", { replace: true });
    } catch (caught) {
      setError(caught.response?.data?.message || "Cannot reach the server. Please try again.");
      setErrors(caught.response?.data?.errors || []);
    }
  };

  return (
    <main className="auth-page">
      <form className="card form" onSubmit={submit}>
        <h1>Register</h1>
        <Message type="error" message={error} errors={errors} />
        {["name", "email", "password", "age"].map((field) => (
          <label key={field}>
            {field === "age" ? "Age" : field[0].toUpperCase() + field.slice(1)}
            <input
              type={field === "password" ? "password" : field === "age" ? "number" : field === "email" ? "email" : "text"}
              value={form[field]}
              onChange={(event) => setForm({ ...form, [field]: event.target.value })}
            />
          </label>
        ))}
        <button className="button" type="submit">Register</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
