import { Request, Response, NextFunction } from "express";
import * as viajeService from "./viaje.service";
import {
  ActualizarAsignacionInput,
  ActualizarEstadoViajeInput,
  compartidosDisponiblesQuerySchema,
  disponibilidadFechaQuerySchema,
  listViajesQuerySchema,
} from "./viaje.schema";

export async function compartidosDisponibles(req: Request, res: Response, next: NextFunction) {
  try {
    const query = compartidosDisponiblesQuerySchema.parse(req.query);
    const viajes = await viajeService.getCompartidosDisponibles(query);
    res.status(200).json({ data: { viajes } });
  } catch (error) {
    next(error);
  }
}

export async function vehiculosDisponibles(req: Request, res: Response, next: NextFunction) {
  try {
    const { fecha } = disponibilidadFechaQuerySchema.parse(req.query);
    const vehiculos = await viajeService.getVehiculosDisponibles(fecha);
    res.status(200).json({ data: { vehiculos } });
  } catch (error) {
    next(error);
  }
}

export async function conductoresDisponibles(req: Request, res: Response, next: NextFunction) {
  try {
    const { fecha } = disponibilidadFechaQuerySchema.parse(req.query);
    const conductores = await viajeService.getConductoresDisponibles(fecha);
    res.status(200).json({ data: { conductores } });
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listViajesQuerySchema.parse(req.query);
    const { viajes, pagination } = await viajeService.listViajes(query);
    res.status(200).json({ data: { viajes, pagination } });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const viaje = await viajeService.getViajeById(req.params.id);
    res.status(200).json({ data: { viaje } });
  } catch (error) {
    next(error);
  }
}

export async function actualizarAsignacion(req: Request, res: Response, next: NextFunction) {
  try {
    const viaje = await viajeService.actualizarAsignacionViaje(
      req.params.id,
      req.body as ActualizarAsignacionInput,
    );
    res.status(200).json({ data: { viaje } });
  } catch (error) {
    next(error);
  }
}

export async function actualizarEstado(req: Request, res: Response, next: NextFunction) {
  try {
    const viaje = await viajeService.actualizarEstadoViaje(
      req.params.id,
      req.body as ActualizarEstadoViajeInput,
    );
    res.status(200).json({ data: { viaje } });
  } catch (error) {
    next(error);
  }
}
