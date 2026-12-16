export default function Message({ type = "info", message, errors = [] }) {
  if (!message && (!errors || errors.length === 0)) return null;
  return (
    <div className={`message ${type}`}>
      {message && <div>{message}</div>}
      {errors?.length > 0 && (
        <ul>{errors.map((error, index) => <li key={index}>{error}</li>)}</ul>
      )}
    </div>
  );
}
