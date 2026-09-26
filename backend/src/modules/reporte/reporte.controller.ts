import { Request, Response, NextFunction } from "express";
import * as reporteService from "./reporte.service";
import { rangoFechasQuerySchema } from "./reporte.schema";

export async function embudoConversion(req: Request, res: Response, next: NextFunction) {
  try {
    const query = rangoFechasQuerySchema.parse(req.query);
    const data = await reporteService.getEmbudoConversion(query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function ingresos(req: Request, res: Response, next: NextFunction) {
  try {
    const query = rangoFechasQuerySchema.parse(req.query);
    const data = await reporteService.getIngresos(query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function estacionalidad(req: Request, res: Response, next: NextFunction) {
  try {
    const query = rangoFechasQuerySchema.parse(req.query);
    const data = await reporteService.getEstacionalidad(query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function producto(req: Request, res: Response, next: NextFunction) {
  try {
    const query = rangoFechasQuerySchema.parse(req.query);
    const data = await reporteService.getProducto(query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function operacion(req: Request, res: Response, next: NextFunction) {
  try {
    const query = rangoFechasQuerySchema.parse(req.query);
    const data = await reporteService.getOperacion(query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function perfilTurista(req: Request, res: Response, next: NextFunction) {
  try {
    const query = rangoFechasQuerySchema.parse(req.query);
    const data = await reporteService.getPerfilTurista(query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}
