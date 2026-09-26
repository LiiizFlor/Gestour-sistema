import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UnauthorizedError } from "../lib/errors";
import { getUsuarioById, UsuarioSafe } from "../modules/auth/auth.service";

declare global {
  namespace Express {
    interface Request {
      user?: UsuarioSafe;
    }
  }
}

interface JwtPayload {
  sub: string;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

    if (!token) {
      throw new UnauthorizedError("No autenticado");
    }

    let payload: JwtPayload;
    try {
      payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
    } catch {
      throw new UnauthorizedError("No autenticado");
    }

    req.user = await getUsuarioById(payload.sub);
    next();
  } catch (error) {
    next(error);
  }
}
