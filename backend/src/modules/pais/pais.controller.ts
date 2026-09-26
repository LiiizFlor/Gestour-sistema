import { Request, Response, NextFunction } from "express";
import * as paisService from "./pais.service";

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const paises = await paisService.listPaises();
    res.status(200).json({ data: { paises } });
  } catch (error) {
    next(error);
  }
}

export async function listProvincias(req: Request, res: Response, next: NextFunction) {
  try {
    const provincias = await paisService.listProvinciasDePais(req.params.id);
    res.status(200).json({ data: { provincias } });
  } catch (error) {
    next(error);
  }
}
