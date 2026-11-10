import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import multer from "multer";
import { AppError } from "../lib/errors";

const MENSAJES_MULTER: Record<string, string> = {
  LIMIT_FILE_SIZE: "El archivo supera el tamaño máximo permitido (5 MB)",
  LIMIT_FILE_COUNT: "Se superó la cantidad máxima de archivos por subida",
  LIMIT_UNEXPECTED_FILE: "El campo del archivo no es el esperado",
};

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: { message: err.message, code: err.code, field: err.field, fields: err.fields },
    });
    return;
  }

  if (err instanceof ZodError) {
    const primero = err.issues[0];
    res.status(400).json({
      error: {
        message: primero?.message ?? "Datos inválidos",
        code: "VALIDATION_ERROR",
        field: primero && primero.path.length > 0 ? primero.path.join(".") : undefined,
      },
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    res.status(409).json({
      error: { message: "El registro ya existe", code: "DUPLICATE" },
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    res.status(400).json({
      error: {
        message: MENSAJES_MULTER[err.code] ?? "No se pudo procesar el archivo subido",
        code: "UPLOAD_ERROR",
      },
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    error: { message: "Error interno del servidor" },
  });
}
