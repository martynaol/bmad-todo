import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { createTodoRouter } from './routes/todo-routes';
import { errorHandler } from './middleware/error-handler';

export function createApp(db: Database.Database) {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '1kb' }));

  // Health check
  app.get('/health', (_req, res) => {
    try {
      db.prepare('SELECT 1').get();
      res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: 'unhealthy', timestamp: new Date().toISOString() });
    }
  });

  // Routes
  app.use('/api/todos', createTodoRouter(db));

  // Error handling (must be last)
  app.use(errorHandler);

  return app;
}
