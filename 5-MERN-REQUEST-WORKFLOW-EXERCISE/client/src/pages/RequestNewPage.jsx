import { useState } from "react";
import { useNavigate } from "react-router";
import { createRequest } from "../api/requestApi";
import { LOAN_TYPES, validateRequest } from "../utils/validators";
import Message from "../components/Message";

export default function RequestNewPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ loanType: "HOME", amount: "", tenureMonths: "", purpose: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const validation = validateRequest(form);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setRunning(true);
    try {
      const response = await createRequest({
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose.trim(),
      });
      navigate(`/requests/${response.data.data._id}`, {
        state: { message: "Draft saved. Submit it when you are ready." },
      });
    } catch (caught) {
      setError(caught.response?.data?.message || "Cannot reach the server. Please try again.");
      setErrors(Object.fromEntries((caught.response?.data?.errors || []).map((item) => [item, item])));
    } finally {
      setRunning(false);
    }
  };

  return (
    <main className="container">
      <form className="card form" onSubmit={submit}>
        <h1>New loan request</h1>
        <Message type="error" message={error} errors={Object.values(errors)} />
        <label>Loan type
          <select value={form.loanType} onChange={(event) => setForm({ ...form, loanType: event.target.value })}>
            {LOAN_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label>Amount
          <input type="number" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} />
        </label>
        <label>Tenure in months
          <input type="number" value={form.tenureMonths} onChange={(event) => setForm({ ...form, tenureMonths: event.target.value })} />
        </label>
        <label>Purpose
          <textarea value={form.purpose} onChange={(event) => setForm({ ...form, purpose: event.target.value })} />
        </label>
        <button className="button" type="submit" disabled={running}>{running ? "Saving..." : "Save as draft"}</button>
      </form>
    </main>
  );
}
