import './EmptyState.css';

export function EmptyState() {
  return (
    <div className="empty-state" role="status">
      <p className="empty-state__message" data-testid="empty-state-message">
        Your list is as clear as your mind.
      </p>
      <p className="empty-state__hint" data-testid="empty-state-hint">
        Type something above to get started.
      </p>
    </div>
  );
}
