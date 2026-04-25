import './LoadingState.css';

export function LoadingState() {
  return (
    <div className="loading-state" role="status" aria-label="Loading todos">
      <div className="loading-state__spinner" />
      <p className="loading-state__message">Loading your todos…</p>
    </div>
  );
}
