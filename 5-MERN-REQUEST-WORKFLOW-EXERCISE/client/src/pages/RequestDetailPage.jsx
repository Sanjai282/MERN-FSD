import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  cancelRequest,
  decideRequest,
  discardRequest,
  editRequest,
  getRequest,
  submitRequest,
} from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import ConfirmInline from "../components/ConfirmInline";
import Loading from "../components/Loading";
import Message from "../components/Message";
import StatusBadge from "../components/StatusBadge";
import { LOAN_TYPES, validateRequest } from "../utils/validators";

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(location.state?.message || "");
  const [success, setSuccess] = useState(location.state?.message ? location.state.message : "");
  const [errors, setErrors] = useState([]);
  const [mode, setMode] = useState("view");
  const [confirm, setConfirm] = useState(null);
  const [running, setRunning] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [editForm, setEditForm] = useState({});
  const [notFound, setNotFound] = useState(false);

  const fetchRequest = async () => {
    setLoading(true);
    try {
      const response = await getRequest(id);
      setRequest(response.data.data);
      setEditForm({
        loanType: response.data.data.loanType,
        amount: response.data.data.amount,
        tenureMonths: response.data.data.tenureMonths,
        purpose: response.data.data.purpose,
      });
      setNotFound(false);
    } catch (caught) {
      if (caught.response?.status === 404) setNotFound(true);
      if (caught.response?.status === 400) setError(caught.response.data.message);
      if (caught.response?.status === 403) setError(caught.response.data.message);
      if (!caught.response) setError("Cannot reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequest(); }, [id]);

  const runAction = async (action, successMessage) => {
    setRunning(true);
    setError(""); setSuccess(""); setErrors([]);
    try {
      const response = await action();
      setSuccess(successMessage || response.data.message);
      setConfirm(null);
      setMode("view");
      await fetchRequest();
    } catch (caught) {
      const status = caught.response?.status;
      setError(caught.response?.data?.message || "Cannot reach the server. Please try again.");
      setErrors(caught.response?.data?.errors || []);
      if (status === 409) await fetchRequest();
      setConfirm(null);
    } finally {
      setRunning(false);
    }
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    const validation = validateRequest(editForm);
    setErrors(Object.values(validation));
    if (Object.keys(validation).length) return;
    await runAction(
      () => editRequest(id, {
        loanType: editForm.loanType,
        amount: Number(editForm.amount),
        tenureMonths: Number(editForm.tenureMonths),
        purpose: editForm.purpose.trim(),
      }),
      "Draft updated successfully"
    );
  };

  if (loading) return <main className="container"><Loading /></main>;
  if (notFound) return <main className="container"><div className="card"><h1>Request not found</h1><button className="button" type="button" onClick={() => navigate("/requests")}>Back to requests</button></div></main>;
  if (!request) return <main className="container"><div className="card"><Message type="error" message={error} /></div></main>;

  const owner = user.role === "USER" && request.user?._id
    ? request.user._id === user.id || request.user._id === user._id
    : false;
  const ownerFallback = user.role === "USER";
  const isOwner = owner || (ownerFallback && request.user?.email === user.email);

  const decide = async (status) => {
    if (status === "REJECTED" && !remarks.trim()) {
      setError("Remarks are required when rejecting a request");
      setErrors([]);
      return;
    }
    if (remarks.length > 300) {
      setError("Remarks must not exceed 300 characters");
      return;
    }
    await runAction(
      () => decideRequest(id, { status, remarks: remarks.trim() }),
      status === "APPROVED" ? "Request approved successfully" : "Request rejected successfully"
    );
  };

  return (
    <main className="container">
      <div className="card">
        <div className="heading-row"><h1>Loan request</h1><StatusBadge status={request.status} /></div>
        <Message type={success ? "success" : "error"} message={success || error} errors={errors} />

        {mode === "edit" ? (
          <form className="form" onSubmit={saveEdit}>
            <label>Loan type
              <select value={editForm.loanType} onChange={(event) => setEditForm({ ...editForm, loanType: event.target.value })}>
                {LOAN_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label>Amount<input type="number" value={editForm.amount} onChange={(event) => setEditForm({ ...editForm, amount: event.target.value })} /></label>
            <label>Tenure in months<input type="number" value={editForm.tenureMonths} onChange={(event) => setEditForm({ ...editForm, tenureMonths: event.target.value })} /></label>
            <label>Purpose<textarea value={editForm.purpose} onChange={(event) => setEditForm({ ...editForm, purpose: event.target.value })} /></label>
            <div className="actions"><button className="button" type="submit" disabled={running}>Save</button><button className="button secondary" type="button" onClick={() => setMode("view")}>Cancel edit</button></div>
          </form>
        ) : (
          <dl className="details-grid">
            <dt>Loan type</dt><dd>{request.loanType}</dd>
            <dt>Amount</dt><dd>{request.amount?.toLocaleString()}</dd>
            <dt>Tenure</dt><dd>{request.tenureMonths} months</dd>
            <dt>Purpose</dt><dd>{request.purpose}</dd>
            {request.submittedAt && <><dt>Submitted at</dt><dd>{new Date(request.submittedAt).toLocaleString()}</dd></>}
            {request.reviewedBy && <><dt>Reviewed by</dt><dd>{request.reviewedBy.name}</dd></>}
            {request.reviewedAt && <><dt>Reviewed at</dt><dd>{new Date(request.reviewedAt).toLocaleString()}</dd></>}
            {request.remarks && <><dt>Remarks</dt><dd>{request.remarks}</dd></>}
            {user.role === "ADMIN" && request.user && <><dt>Requester</dt><dd>{request.user.name} ({request.user.email})</dd></>}
          </dl>
        )}

        {isOwner && request.status === "DRAFT" && mode !== "edit" && (
          <div className="actions">
            <button className="button" type="button" disabled={running} onClick={() => setMode("edit")}>Edit</button>
            {confirm === "submit" ? (
              <ConfirmInline question="After submitting you cannot edit" running={running} onYes={() => runAction(() => submitRequest(id), "Request submitted successfully")} onNo={() => setConfirm(null)} />
            ) : <button className="button" type="button" disabled={running} onClick={() => setConfirm("submit")}>Submit</button>}
            {confirm === "discard" ? (
              <ConfirmInline question="Discard this draft?" running={running} onYes={() => runAction(() => discardRequest(id), "Draft discarded successfully").then(() => navigate("/requests", { state: { message: "Draft discarded." } }))} onNo={() => setConfirm(null)} />
            ) : <button className="button danger" type="button" disabled={running} onClick={() => setConfirm("discard")}>Discard</button>}
          </div>
        )}

        {isOwner && request.status === "PENDING" && (
          confirm === "cancel" ? (
            <ConfirmInline question="Cancel this request?" running={running} onYes={() => runAction(() => cancelRequest(id), "Request cancelled successfully")} onNo={() => setConfirm(null)} />
          ) : <button className="button danger" type="button" disabled={running} onClick={() => setConfirm("cancel")}>Cancel</button>
        )}

        {user.role === "ADMIN" && request.status === "PENDING" && (
          <div className="decision">
            <label>Remarks (required to reject; max 300)
              <textarea maxLength={300} value={remarks} onChange={(event) => setRemarks(event.target.value)} />
            </label>
            {confirm === "approve" ? (
              <ConfirmInline question="Approve this request?" running={running} onYes={() => decide("APPROVED")} onNo={() => setConfirm(null)} yesLabel="Approve" />
            ) : <button className="button approve" type="button" disabled={running} onClick={() => setConfirm("approve")}>Approve</button>}
            {confirm === "reject" ? (
              <ConfirmInline question="Reject this request?" running={running} onYes={() => decide("REJECTED")} onNo={() => setConfirm(null)} yesLabel="Reject" />
            ) : <button className="button danger" type="button" disabled={running} onClick={() => setConfirm("reject")}>Reject</button>}
          </div>
        )}
      </div>
    </main>
  );
}
