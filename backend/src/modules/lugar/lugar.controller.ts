import { Request, Response, NextFunction } from "express";
import * as lugarService from "./lugar.service";
import { CreateLugarInput, listLugaresQuerySchema, UpdateLugarInput } from "./lugar.schema";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listLugaresQuerySchema.parse(req.query);
    const { lugares, pagination } = await lugarService.listLugares(query);
    res.status(200).json({ data: { lugares, pagination } });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const lugar = await lugarService.getLugarById(req.params.id);
    res.status(200).json({ data: { lugar } });
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const lugar = await lugarService.createLugar(req.body as CreateLugarInput);
    res.status(201).json({ data: { lugar } });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const lugar = await lugarService.updateLugar(req.params.id, req.body as UpdateLugarInput);
    res.status(200).json({ data: { lugar } });
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const lugar = await lugarService.deactivateLugar(req.params.id);
    res.status(200).json({ data: { lugar } });
  } catch (error) {
    next(error);
  }
}

export async function activate(req: Request, res: Response, next: NextFunction) {
  try {
    const lugar = await lugarService.reactivateLugar(req.params.id);
    res.status(200).json({ data: { lugar } });
  } catch (error) {
    next(error);
  }
}

export async function resumen(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await lugarService.getResumenLugares();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}
