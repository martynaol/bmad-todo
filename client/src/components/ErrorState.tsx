import './ErrorState.css';

interface ErrorStateProps {
  message: string;
}

export function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className="error-state" data-testid="error-state" role="alert">
      <p className="error-state__message">{message}</p>
    </div>
  );
}
