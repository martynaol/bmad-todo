import { useState, useEffect, useCallback, useRef } from 'react';
import { Todo } from '../types/todo';
import {
  fetchTodos,
  createTodo,
  toggleTodo as toggleTodoApi,
  deleteTodo as deleteTodoApi,
  deleteCompletedTodos as deleteCompletedTodosApi,
  reorderTodos as reorderTodosApi,
} from '../services/todo-service';

interface UseTodosResult {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  addTodo: (title: string) => Promise<void>;
  toggleTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
  deleteCompletedTodos: () => void;
  reorderTodos: (orderedIds: number[]) => void;
  completedCount: number;
  submitting: boolean;
  isInitialLoad: boolean;
}

let tempIdCounter = -1;

export function useTodos(): UseTodosResult {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Ref mirror of todos — used to read current state in debounced callbacks without abusing setTodos
  const todosRef = useRef<Todo[]>(todos);

  // Helper to keep ref in sync whenever state changes
  const setTodosWithRef = useCallback((updater: Todo[] | ((prev: Todo[]) => Todo[])) => {
    setTodos((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      todosRef.current = next;
      return next;
    });
  }, []);

  // Mid-refresh resilience: Server is the source of truth. If a user refreshes while a
  // debounced toggle (300ms) or reorder (500ms) is pending, the mutation is lost client-side
  // but the server state remains consistent. On reload, GET /api/todos returns authoritative
  // data. Non-debounced operations (create, delete, bulk delete) fire immediately, so they
  // are always persisted before a refresh could interrupt. No beforeunload flush is needed —
  // the debounce windows are negligible and server state is never corrupted.

  useEffect(() => {
    let cancelled = false;

    async function loadTodos() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchTodos();
        if (!cancelled) {
          setTodosWithRef(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong — we couldn't load your todos. Try refreshing?",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          // Flip AFTER state update so first render skips animation
          requestAnimationFrame(() => {
            if (!cancelled) setIsInitialLoad(false);
          });
        }
      }
    }

    loadTodos();

    return () => {
      cancelled = true;
    };
  }, []);

  const addTodo = useCallback(
    async (title: string) => {
      if (submitting) return;

      const tempId = tempIdCounter--;
      const now = new Date().toISOString();
      const optimisticTodo: Todo = {
        id: tempId,
        title,
        completed: false,
        sortOrder: Number.MAX_SAFE_INTEGER,
        userId: 'default-user',
        createdAt: now,
        updatedAt: now,
      };

      setSubmitting(true);
      setError(null);
      setTodosWithRef((prev) => [optimisticTodo, ...prev]);

      try {
        const savedTodo = await createTodo(title);
        setTodosWithRef((prev) => prev.map((t) => (t.id === tempId ? savedTodo : t)));
      } catch (err) {
        setTodosWithRef((prev) => prev.filter((t) => t.id !== tempId));
        setError(
          err instanceof Error ? err.message : "We couldn't save that one — give it another try?",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [submitting],
  );

  // Debounce timers for toggle — keyed by todo id
  const toggleTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  // Cleanup all pending debounce timers on unmount
  useEffect(() => {
    return () => {
      toggleTimers.current.forEach((timer) => clearTimeout(timer));
      toggleTimers.current.clear();
      if (reorderTimer.current) clearTimeout(reorderTimer.current);
    };
  }, []);

  // Multi-tab resilience: refetch todos when tab becomes visible again
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Cancel pending debounced operations — fresh data will override
        toggleTimers.current.forEach((timer) => clearTimeout(timer));
        toggleTimers.current.clear();
        if (reorderTimer.current) {
          clearTimeout(reorderTimer.current);
          reorderTimer.current = null;
        }

        // Silent refetch — no loading state, no error on failure
        fetchTodos()
          .then((freshTodos) => {
            setTodosWithRef(freshTodos);
            setError(null);
          })
          .catch(() => {
            // Silently ignore — user just switched tabs, don't alarm them
            console.debug('Background refetch failed — using cached data');
          });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [setTodosWithRef]);

  const toggleTodo = useCallback(
    (id: number) => {
      // Optimistic UI: immediately flip completed state
      setTodosWithRef((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t,
        ),
      );
      setError(null);

      // Clear any existing debounce timer for this todo
      const existingTimer = toggleTimers.current.get(id);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      // Debounce: only persist the final state after 300ms of inactivity
      const timer = setTimeout(async () => {
        toggleTimers.current.delete(id);

        // Read current state from ref — no setTodos abuse
        const todo = todosRef.current.find((t) => t.id === id);
        if (!todo) return;
        const targetCompleted = todo.completed;

        try {
          const updated = await toggleTodoApi(id, targetCompleted);
          setTodosWithRef((prev) => prev.map((t) => (t.id === id ? updated : t)));
        } catch (err) {
          // Rollback: revert to opposite state
          setTodosWithRef((prev) =>
            prev.map((t) =>
              t.id === id
                ? { ...t, completed: !targetCompleted, updatedAt: new Date().toISOString() }
                : t,
            ),
          );
          setError(
            err instanceof Error ? err.message : "Couldn't update that todo — give it another try?",
          );
        }
      }, 300);

      toggleTimers.current.set(id, timer);
    },
    [setTodosWithRef],
  );

  const deleteTodo = useCallback(
    (id: number) => {
      // Cancel any pending toggle timer for this id
      const pendingTimer = toggleTimers.current.get(id);
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        toggleTimers.current.delete(id);
      }

      // Cancel any pending reorder timer — the reorder payload would include the deleted ID
      if (reorderTimer.current) {
        clearTimeout(reorderTimer.current);
        reorderTimer.current = null;
      }

      // Capture todo and position for rollback
      const currentTodos = todosRef.current;
      const index = currentTodos.findIndex((t) => t.id === id);
      const removed = currentTodos[index];
      if (!removed) return;

      // Optimistic removal
      setTodosWithRef((prev) => prev.filter((t) => t.id !== id));
      setError(null);

      deleteTodoApi(id).catch((err) => {
        // Rollback: reinsert at original position
        setTodosWithRef((prev) => {
          const next = [...prev];
          next.splice(Math.min(index, next.length), 0, removed);
          return next;
        });
        setError(
          err instanceof Error
            ? err.message
            : "That didn't work — the todo is back. Give it another try?",
        );
      });
    },
    [setTodosWithRef],
  );

  const completedCount = todos.filter((t) => t.completed).length;

  // Debounce timer for reorder
  const reorderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reorderTodos = useCallback(
    (orderedIds: number[]) => {
      // Snapshot for rollback BEFORE optimistic update
      const snapshot = [...todosRef.current];

      // Optimistic: reorder in state immediately with updated sortOrder values
      setTodosWithRef((prev) => {
        const active = prev.filter((t) => !t.completed);
        const completed = prev.filter((t) => t.completed);
        const reordered = orderedIds
          .map((id) => active.find((t) => t.id === id))
          .filter(Boolean) as Todo[];
        // Update sortOrder so useMemo sort preserves the new order
        const withUpdatedOrder = reordered.map((t, index) => ({
          ...t,
          sortOrder: reordered.length - index,
        }));
        return [...withUpdatedOrder, ...completed];
      });
      setError(null);

      // Clear previous debounce timer
      if (reorderTimer.current) clearTimeout(reorderTimer.current);

      // Debounce: persist after 500ms
      reorderTimer.current = setTimeout(async () => {
        reorderTimer.current = null;
        try {
          await reorderTodosApi(orderedIds);
        } catch (err) {
          // Rollback to pre-drag state
          setTodosWithRef(snapshot);
          setError(
            err instanceof Error
              ? err.message
              : "Couldn't save your new order — it's been reverted. Give it another try?",
          );
        }
      }, 500);
    },
    [setTodosWithRef],
  );

  const deleteCompletedTodos = useCallback(() => {
    // Cancel pending toggle timers for all completed todo IDs
    todosRef.current
      .filter((t) => t.completed)
      .forEach((t) => {
        const timer = toggleTimers.current.get(t.id);
        if (timer) {
          clearTimeout(timer);
          toggleTimers.current.delete(t.id);
        }
      });

    // Snapshot for rollback
    const completedTodos = todosRef.current.filter((t) => t.completed);

    // Optimistic removal
    setTodosWithRef((prev) => prev.filter((t) => !t.completed));
    setError(null);

    // API call + rollback on failure
    deleteCompletedTodosApi().catch((err) => {
      setTodosWithRef((prev) => [...prev, ...completedTodos]);
      setError(
        err instanceof Error
          ? err.message
          : "Couldn't clear completed items — they're still there. Give it another try?",
      );
    });
  }, [setTodosWithRef]);

  return {
    todos,
    loading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    deleteCompletedTodos,
    reorderTodos,
    completedCount,
    submitting,
    isInitialLoad,
  };
}
