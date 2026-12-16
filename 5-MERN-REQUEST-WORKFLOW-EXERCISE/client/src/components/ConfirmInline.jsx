export default function ConfirmInline({ question, running, onYes, onNo, yesLabel = "Yes", noLabel = "No" }) {
  return (
    <div className="confirm-inline">
      <span>{question}</span>
      <button type="button" className="button danger" disabled={running} onClick={onYes}>{running ? "Working..." : yesLabel}</button>
      <button type="button" className="button secondary" disabled={running} onClick={onNo}>{noLabel}</button>
    </div>
  );
}
