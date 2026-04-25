import { useState, FormEvent, ChangeEvent } from 'react';
import { TODO_TITLE_MIN_LENGTH, TODO_TITLE_MAX_LENGTH } from 'shared/constants';
import './TodoInput.css';

interface TodoInputProps {
  onSubmit: (title: string) => void;
  disabled: boolean;
}

export function TodoInput({ onSubmit, disabled }: TodoInputProps) {
  const [value, setValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value);
    if (validationError) {
      setValidationError(null);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const trimmed = value.trim();

    // Silently reject empty/whitespace-only
    if (trimmed.length === 0) {
      return;
    }

    if (trimmed.length < TODO_TITLE_MIN_LENGTH) {
      setValidationError('Almost there — just need a couple more characters');
      return;
    }

    if (trimmed.length > TODO_TITLE_MAX_LENGTH) {
      setValidationError("That's quite a mouthful — try keeping it under 100 characters");
      return;
    }

    onSubmit(trimmed);
    setValue('');
    setValidationError(null);
  }

  return (
    <form className="todo-input" onSubmit={handleSubmit}>
      <input
        className="todo-input__field"
        type="text"
        placeholder="Write before you forget"
        aria-label="New todo"
        value={value}
        onChange={handleChange}
        disabled={disabled}
      />
      {validationError && (
        <p className="todo-input__error" data-testid="validation-error" role="alert">
          {validationError}
        </p>
      )}
    </form>
  );
}
