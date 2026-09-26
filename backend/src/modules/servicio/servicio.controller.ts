import { Request, Response, NextFunction } from "express";
import * as servicioService from "./servicio.service";
import {
  CreateServicioInput,
  listServiciosQuerySchema,
  UpdateServicioInput,
} from "./servicio.schema";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listServiciosQuerySchema.parse(req.query);
    const { servicios, pagination } = await servicioService.listServicios(query);
    res.status(200).json({ data: { servicios, pagination } });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const servicio = await servicioService.getServicioById(req.params.id);
    res.status(200).json({ data: { servicio } });
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const servicio = await servicioService.createServicio(req.body as CreateServicioInput);
    res.status(201).json({ data: { servicio } });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const servicio = await servicioService.updateServicio(
      req.params.id,
      req.body as UpdateServicioInput,
    );
    res.status(200).json({ data: { servicio } });
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const servicio = await servicioService.deactivateServicio(req.params.id);
    res.status(200).json({ data: { servicio } });
  } catch (error) {
    next(error);
  }
}

export async function activate(req: Request, res: Response, next: NextFunction) {
  try {
    const servicio = await servicioService.reactivateServicio(req.params.id);
    res.status(200).json({ data: { servicio } });
  } catch (error) {
    next(error);
  }
}

export async function resumen(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await servicioService.getResumenServicios();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function listPublico(_req: Request, res: Response, next: NextFunction) {
  try {
    const { servicios } = await servicioService.listServicios({
      page: 1,
      limit: 100,
      activo: true,
    });
    res.status(200).json({ data: { servicios } });
  } catch (error) {
    next(error);
  }
}

export async function getByIdPublico(req: Request, res: Response, next: NextFunction) {
  try {
    const servicio = await servicioService.getServicioById(req.params.id, { soloActivo: true });
    res.status(200).json({ data: { servicio } });
  } catch (error) {
    next(error);
  }
}
