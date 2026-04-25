import { Router, Request, Response, NextFunction } from 'express';
import Database from 'better-sqlite3';
import { validateTodoTitle, validateReorderPayload } from '../../../shared/validators';
import { TodoRow, todoRowToTodo } from '../types/todo';
import { ApiError } from '../middleware/error-handler';

export function createTodoRouter(db: Database.Database): Router {
  const router = Router();

  // POST /api/todos
  router.post('/', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title } = req.body;

      const validation = validateTodoTitle(title);
      if (!validation.valid) {
        throw new ApiError(validation.error!, 400);
      }

      const trimmedTitle = (title as string).trim();
      const now = new Date().toISOString();

      // Get next sort_order
      const maxRow = db.prepare('SELECT MAX(sort_order) as max_order FROM todos').get() as
        | { max_order: number | null }
        | undefined;
      const nextOrder = (maxRow?.max_order ?? 0) + 1;

      const stmt = db.prepare(`
        INSERT INTO todos (title, completed, sort_order, user_id, created_at, updated_at)
        VALUES (?, 0, ?, 'default-user', ?, ?)
      `);

      const result = stmt.run(trimmedTitle, nextOrder, now, now);

      const row = db
        .prepare('SELECT * FROM todos WHERE id = ?')
        .get(result.lastInsertRowid) as TodoRow;

      res.status(201).json(todoRowToTodo(row));
    } catch (err) {
      next(err);
    }
  });

  // GET /api/todos
  router.get('/', (req: Request, res: Response, next: NextFunction) => {
    try {
      const rows = db.prepare('SELECT * FROM todos ORDER BY sort_order DESC').all() as TodoRow[];
      res.status(200).json(rows.map(todoRowToTodo));
    } catch (err) {
      next(err);
    }
  });

  // PATCH /api/todos/reorder — MUST be before /:id to prevent "reorder" being parsed as id param
  router.patch('/reorder', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { orderedIds } = req.body;

      const validation = validateReorderPayload(orderedIds);
      if (!validation.valid) {
        throw new ApiError(validation.error!, 400);
      }

      // Verify all IDs exist and are active
      const activeTodos = db.prepare('SELECT id FROM todos WHERE completed = 0').all() as {
        id: number;
      }[];
      const activeIds = new Set(activeTodos.map((t) => t.id));

      for (const id of orderedIds as number[]) {
        if (!activeIds.has(id)) {
          throw new ApiError(`Todo ${id} not found or is completed`, 400);
        }
      }

      if ((orderedIds as number[]).length !== activeTodos.length) {
        throw new ApiError(
          `orderedIds must include all active todos (expected ${activeTodos.length}, got ${(orderedIds as number[]).length})`,
          400,
        );
      }

      // Transaction: update sort_order for each ID
      const now = new Date().toISOString();
      const updateStmt = db.prepare('UPDATE todos SET sort_order = ?, updated_at = ? WHERE id = ?');

      const reorder = db.transaction(() => {
        (orderedIds as number[]).forEach((id: number, index: number) => {
          // First in array = highest sort_order (displayed first)
          updateStmt.run((orderedIds as number[]).length - index, now, id);
        });
      });

      reorder();

      // Return all todos in new order
      const rows = db.prepare('SELECT * FROM todos ORDER BY sort_order DESC').all() as TodoRow[];
      res.status(200).json(rows.map(todoRowToTodo));
    } catch (err) {
      next(err);
    }
  });

  // PATCH /api/todos/:id
  router.patch('/:id(\\d+)', (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new ApiError('Invalid todo ID', 400);
      }

      const { completed } = req.body;
      if (typeof completed !== 'boolean') {
        throw new ApiError('completed must be a boolean', 400);
      }

      const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as
        | TodoRow
        | undefined;
      if (!existing) {
        throw new ApiError('Todo not found', 404);
      }

      const now = new Date().toISOString();
      db.prepare('UPDATE todos SET completed = ?, updated_at = ? WHERE id = ?').run(
        completed ? 1 : 0,
        now,
        id,
      );

      const updated = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as TodoRow;
      res.status(200).json(todoRowToTodo(updated));
    } catch (err) {
      next(err);
    }
  });

  // DELETE /api/todos/completed — MUST be before /:id to prevent "completed" being parsed as id param
  router.delete('/completed', (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = db.prepare('DELETE FROM todos WHERE completed = 1').run();
      res.status(200).json({ deletedCount: result.changes });
    } catch (err) {
      next(err);
    }
  });

  // DELETE /api/todos/:id
  router.delete('/:id(\\d+)', (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new ApiError('Invalid todo ID', 400);
      }

      const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);

      if (result.changes === 0) {
        // Idempotent: already deleted or never existed — safe 204
        res.status(204).send();
        return;
      }

      res.status(200).json({ message: 'Todo deleted' });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
