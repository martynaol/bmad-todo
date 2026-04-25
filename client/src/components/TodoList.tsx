import { useMemo, useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { Todo } from '../types/todo';
import { TodoItem } from './TodoItem';
import { BulkDeleteConfirm } from './BulkDeleteConfirm';
import './TodoList.css';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onReorder: (orderedIds: number[]) => void;
  completedCount: number;
  onDeleteCompleted: () => void;
  skipAnimation?: boolean;
}

export function TodoList({
  todos,
  onToggle,
  onDelete,
  onReorder,
  completedCount,
  onDeleteCompleted,
  skipAnimation,
}: TodoListProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [activeDragId, setActiveDragId] = useState<number | null>(null);

  const handleBulkDelete = useCallback(() => {
    setShowConfirm(true);
  }, []);

  const handleConfirm = useCallback(() => {
    setShowConfirm(false);
    onDeleteCompleted();
  }, [onDeleteCompleted]);

  const handleCancel = useCallback(() => {
    setShowConfirm(false);
  }, []);

  // Memoize sort — only recompute when todos array changes
  const sorted = useMemo(
    () =>
      [...todos].sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        if (!a.completed) {
          return b.sortOrder - a.sortOrder;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [todos],
  );

  const hasActive = sorted.some((t) => !t.completed);
  const hasCompleted = sorted.some((t) => t.completed);
  const showSeparator = hasActive && hasCompleted;

  const activeItems = useMemo(() => sorted.filter((t) => !t.completed), [sorted]);
  const completedItems = useMemo(() => sorted.filter((t) => t.completed), [sorted]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDragId(event.active.id as number);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDragId(null);
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = activeItems.findIndex((t) => t.id === active.id);
      const newIndex = activeItems.findIndex((t) => t.id === over.id);
      const reordered = arrayMove(activeItems, oldIndex, newIndex);
      onReorder(reordered.map((t) => t.id));
    },
    [activeItems, onReorder],
  );

  const handleDragCancel = useCallback(() => {
    setActiveDragId(null);
  }, []);

  const draggedTodo = activeDragId ? activeItems.find((t) => t.id === activeDragId) : null;

  return (
    <>
      {completedCount > 0 && (
        <div className="todo-list__bulk-delete">
          <button
            className="todo-list__bulk-delete-button"
            onClick={handleBulkDelete}
            title="Remove completed items"
            aria-label="Remove completed items"
          >
            🗑
          </button>
          {showConfirm && (
            <BulkDeleteConfirm
              count={completedCount}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
            />
          )}
        </div>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext
          items={activeItems.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="todo-list" aria-label="Todo list">
            {activeItems.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                skipAnimation={skipAnimation}
              />
            ))}
            {showSeparator && (
              <li className="todo-list__separator" role="separator" aria-hidden="true" />
            )}
            {completedItems.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                skipAnimation={skipAnimation}
              />
            ))}
          </ul>
        </SortableContext>
        <DragOverlay>
          {draggedTodo ? (
            <TodoItem
              todo={draggedTodo}
              onToggle={onToggle}
              onDelete={onDelete}
              isOverlay
              skipAnimation
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}
