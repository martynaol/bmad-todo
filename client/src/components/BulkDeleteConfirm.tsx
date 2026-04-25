import { useEffect, useRef } from 'react';
import './BulkDeleteConfirm.css';

interface BulkDeleteConfirmProps {
  count: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BulkDeleteConfirm({ count, onConfirm, onCancel }: BulkDeleteConfirmProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancel();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const itemText = count === 1 ? 'item' : 'items';

  return (
    <div className="bulk-delete-confirm" role="alertdialog" aria-label="Confirm bulk delete">
      <p className="bulk-delete-confirm__message">
        Delete {count} completed {itemText}?
      </p>
      <div className="bulk-delete-confirm__actions">
        <button
          className="bulk-delete-confirm__button bulk-delete-confirm__button--danger"
          onClick={onConfirm}
        >
          Delete
        </button>
        <button
          ref={cancelRef}
          className="bulk-delete-confirm__button bulk-delete-confirm__button--cancel"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
