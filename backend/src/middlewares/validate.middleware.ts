import { NextFunction, Request, Response } from "express";
import { ValidationError } from "../lib/errors";

interface ZodIssueLike {
  path: (string | number)[];
  message: string;
}

// Interfaz mínima en vez de ZodType: el esquema de la reserva viene del
// paquete compartido (@gestour/shared), que trae su propia copia de zod.
interface SchemaLike {
  safeParseAsync(
    data: unknown,
  ): Promise<{ success: true; data: unknown } | { success: false; error: { issues: ZodIssueLike[] } }>;
}

type SchemaSource = SchemaLike | (() => Promise<SchemaLike>);

function erroresPorCampo(issues: ZodIssueLike[]): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const issue of issues) {
    const clave = issue.path.length > 0 ? issue.path.join(".") : "_general";
    if (!(clave in errores)) errores[clave] = issue.message;
  }
  return errores;
}

export function validate(source: SchemaSource) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = typeof source === "function" ? await source() : source;
      const result = await schema.safeParseAsync(req.body);

      if (!result.success) {
        const [primero] = result.error.issues;
        throw new ValidationError(
          primero?.message ?? "Datos inválidos",
          "VALIDATION_ERROR",
          primero && primero.path.length > 0 ? primero.path.join(".") : undefined,
          erroresPorCampo(result.error.issues),
        );
      }

      req.body = result.data;
      next();
    } catch (error) {
      next(error);
    }
  };
}
