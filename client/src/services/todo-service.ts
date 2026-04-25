import { Todo } from '../types/todo';

export async function fetchTodos(): Promise<Todo[]> {
  const response = await fetch('/api/todos');

  if (!response.ok) {
    throw new Error('Failed to load your todos. Try refreshing?');
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error('Unexpected response from server. Try refreshing?');
  }

  return data as Todo[];
}

export async function createTodo(title: string): Promise<Todo> {
  const response = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Something went wrong' }));
    throw new Error(body.error || 'Failed to save your todo. Give it another try?');
  }

  return response.json() as Promise<Todo>;
}

export async function toggleTodo(id: number, completed: boolean): Promise<Todo> {
  const response = await fetch(`/api/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Something went wrong' }));
    throw new Error(body.error || "Couldn't update that todo — give it another try?");
  }

  return response.json() as Promise<Todo>;
}

export async function deleteTodo(id: number): Promise<void> {
  const response = await fetch(`/api/todos/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Something went wrong' }));
    throw new Error(body.error || "That didn't work — give it another try?");
  }
}

export async function deleteCompletedTodos(): Promise<{ deletedCount: number }> {
  const response = await fetch('/api/todos/completed', {
    method: 'DELETE',
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Something went wrong' }));
    throw new Error(
      body.error || "Couldn't clear completed items — they're still there. Give it another try?",
    );
  }

  return response.json() as Promise<{ deletedCount: number }>;
}

export async function reorderTodos(orderedIds: number[]): Promise<Todo[]> {
  const response = await fetch('/api/todos/reorder', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderedIds }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: 'Something went wrong' }));
    throw new Error(
      body.error || "Couldn't save your new order — it's been reverted. Give it another try?",
    );
  }

  return response.json() as Promise<Todo[]>;
}
