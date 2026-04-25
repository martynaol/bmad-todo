import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.resolve(__dirname, '..', '..', 'server', 'data', 'todos.db');

export function clearTodos() {
  const db = new Database(DB_PATH);
  db.exec('DELETE FROM todos');
  db.close();
}

export function seedTodos(count: number) {
  const db = new Database(DB_PATH);
  const stmt = db.prepare(`
    INSERT INTO todos (title, completed, sort_order, user_id, created_at, updated_at)
    VALUES (?, 0, ?, 'default-user', ?, ?)
  `);
  const insertAll = db.transaction(() => {
    for (let i = 1; i <= count; i++) {
      // Stagger timestamps so newest = highest i (Todo {count} appears first)
      const ts = new Date(Date.now() - (count - i) * 1000).toISOString();
      stmt.run(`Todo ${i}`, i, ts, ts);
    }
  });
  insertAll();
  db.close();
}

export function seedTodoWithTitle(title: string) {
  const db = new Database(DB_PATH);
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO todos (title, completed, sort_order, user_id, created_at, updated_at) VALUES (?, 0, 1, 'default-user', ?, ?)`,
  ).run(title, now, now);
  db.close();
}

export function seedMixedTodos(active: string[], completed: string[]) {
  const db = new Database(DB_PATH);
  const stmt = db.prepare(`
    INSERT INTO todos (title, completed, sort_order, user_id, created_at, updated_at)
    VALUES (?, ?, ?, 'default-user', ?, ?)
  `);
  const total = active.length + completed.length;
  const insertAll = db.transaction(() => {
    active.forEach((title, i) => {
      const ts = new Date(Date.now() - (total - i) * 1000).toISOString();
      stmt.run(title, 0, i + 1, ts, ts);
    });
    completed.forEach((title, i) => {
      const ts = new Date(Date.now() - (total - active.length - i) * 1000).toISOString();
      stmt.run(title, 1, active.length + i + 1, ts, ts);
    });
  });
  insertAll();
  db.close();
}
