import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";
import { LoginInput } from "./auth.schema";

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body as LoginInput;
    const { token, usuario } = await authService.login(email, password);
    res.status(200).json({ data: { token, usuario } });
  } catch (error) {
    next(error);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    res.status(200).json({ data: { usuario: req.user } });
  } catch (error) {
    next(error);
  }
}
