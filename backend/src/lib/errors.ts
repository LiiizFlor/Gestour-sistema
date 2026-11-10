export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly field?: string,
    /** Errores por campo: { "pasajeros.0.nombre": "mensaje" }. */
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    code?: string,
    field?: string,
    fields?: Record<string, string>,
  ) {
    super(message, 400, code, field, fields);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "No autenticado", code?: string) {
    super(message, 401, code);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "No autorizado", code?: string) {
    super(message, 403, code);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "No encontrado", code?: string) {
    super(message, 404, code);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, code?: string) {
    super(message, 409, code);
  }
}
