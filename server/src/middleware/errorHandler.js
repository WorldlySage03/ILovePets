/**
 * Centralized error handler.
 * Never leaks stack traces to the client in production.
 */
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  console.error(`[error] ${statusCode} - ${err.message}`);
  if (!isProduction) {
    console.error(err.stack);
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(!isProduction && { stack: err.stack }),
  });
}

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
