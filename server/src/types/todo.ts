export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  sortOrder: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTodoInput {
  title: string;
}

export interface TodoRow {
  id: number;
  title: string;
  completed: number;
  sort_order: number;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export function todoRowToTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed === 1,
    sortOrder: row.sort_order,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
