import { memo, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Todo } from '../types/todo';
import './TodoItem.css';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  isOverlay?: boolean;
  skipAnimation?: boolean;
}

export const TodoItem = memo(function TodoItem({
  todo,
  onToggle,
  onDelete,
  isOverlay,
  skipAnimation,
}: TodoItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: todo.id,
    disabled: todo.completed,
  });

  // Capture skipAnimation at mount time so items from the initial load
  // never get the animate class, even after isInitialLoad flips to false.
  const skipAnimRef = useRef(skipAnimation);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined,
  };

  const className = [
    'todo-item',
    todo.completed ? 'todo-item--completed' : '',
    isDragging ? 'todo-item--dragging' : '',
    isOverlay ? 'todo-item--overlay' : '',
    !skipAnimRef.current ? 'todo-item--animate' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={className}
      data-testid="todo-item"
      {...(todo.completed ? {} : { ...attributes, ...listeners })}
      aria-roledescription={todo.completed ? undefined : 'sortable'}
    >
      <button
        className="todo-item__delete"
        data-testid="todo-delete-button"
        onClick={() => onDelete(todo.id)}
        aria-label={`Delete "${todo.title}"`}
        type="button"
      >
        <span aria-hidden="true">✕</span>
      </button>
      <p className="todo-item__title" data-testid="todo-item-title">
        {todo.title}
      </p>
      <button
        className="todo-item__toggle"
        data-testid="todo-toggle-button"
        onClick={() => onToggle(todo.id)}
        aria-label={
          todo.completed ? `Mark "${todo.title}" as active` : `Mark "${todo.title}" as completed`
        }
        type="button"
      >
        <span className="todo-item__checkbox" aria-hidden="true">
          {todo.completed ? '✓' : ''}
        </span>
      </button>
    </li>
  );
});
