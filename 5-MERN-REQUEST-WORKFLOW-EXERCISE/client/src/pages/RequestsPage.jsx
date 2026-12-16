import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { getAllRequests, getMyRequests } from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";
import Message from "../components/Message";
import StatusBadge from "../components/StatusBadge";

export default function RequestsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(location.state?.message || "");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const fetchRequests = user.role === "ADMIN" ? getAllRequests : getMyRequests;
    fetchRequests()
      .then((response) => setRequests(response.data.data))
      .catch((caught) => setError(caught.response?.data?.message || "Cannot reach the server. Please try again."))
      .finally(() => setLoading(false));
  }, [user.role]);

  const statuses = user.role === "ADMIN"
    ? ["All", "PENDING", "APPROVED", "REJECTED", "CANCELLED"]
    : ["All", "DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];
  const visible = filter === "All" ? requests : requests.filter((request) => request.status === filter);

  return (
    <main className="container">
      <div className="card">
        <div className="heading-row">
          <h1>Requests</h1>
          {user.role === "USER" && <Link className="button" to="/requests/new">New request</Link>}
        </div>
        <Message type={location.state?.message ? "success" : "error"} message={error} />
        <div className="filters">
          {statuses.map((status) => (
            <button key={status} type="button" className={`filter ${filter === status ? "active" : ""}`} onClick={() => setFilter(status)}>
              {status}
            </button>
          ))}
        </div>
        {loading ? <Loading /> : visible.length === 0 ? (
          <p>No requests yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {user.role === "ADMIN" && <><th>Requester</th><th>Email</th></>}
                  <th>Loan type</th><th>Amount</th><th>Tenure</th><th>Status</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((request) => (
                  <tr key={request._id} onClick={() => window.location.assign(`/requests/${request._id}`)}>
                    {user.role === "ADMIN" && <><td>{request.user?.name}</td><td>{request.user?.email}</td></>}
                    <td><Link to={`/requests/${request._id}`}>{request.loanType}</Link></td>
                    <td>{request.amount.toLocaleString()}</td>
                    <td>{request.tenureMonths}</td>
                    <td><StatusBadge status={request.status} /></td>
                    <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
