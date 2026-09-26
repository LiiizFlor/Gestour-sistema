import { NextFunction, Request, Response } from "express";
import { RolUsuario } from "@prisma/client";
import { ForbiddenError, UnauthorizedError } from "../lib/errors";

export function requireRol(...rolesPermitidos: RolUsuario[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError("No autenticado");
    }

    if (!rolesPermitidos.includes(req.user.rol)) {
      throw new ForbiddenError("No autorizado");
    }

    next();
  };
}
