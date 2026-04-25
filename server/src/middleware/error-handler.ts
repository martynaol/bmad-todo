import { Request, Response, NextFunction } from 'express';

export class ApiError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      error: err.message,
      statusCode: err.statusCode,
    });
    return;
  }

  // Handle JSON parse errors from Express body parser
  const errWithType = err as Error & { type?: string };

  if (errWithType.type === 'entity.too.large') {
    res.status(400).json({
      error: 'Request payload too large',
      statusCode: 400,
    });
    return;
  }

  if (errWithType.type === 'entity.parse.failed') {
    res.status(400).json({
      error: 'Invalid JSON in request body',
      statusCode: 400,
    });
    return;
  }

  // Generic server error
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    statusCode: 500,
  });
}
