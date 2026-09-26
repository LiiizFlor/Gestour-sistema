import { Request, Response, NextFunction } from "express";
import * as vehiculoService from "./vehiculo.service";
import {
  CreateVehiculoInput,
  listVehiculosQuerySchema,
  UpdateVehiculoInput,
} from "./vehiculo.schema";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listVehiculosQuerySchema.parse(req.query);
    const { vehiculos, pagination } = await vehiculoService.listVehiculos(query);
    res.status(200).json({ data: { vehiculos, pagination } });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const vehiculo = await vehiculoService.getVehiculoById(req.params.id);
    res.status(200).json({ data: { vehiculo } });
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const vehiculo = await vehiculoService.createVehiculo(req.body as CreateVehiculoInput);
    res.status(201).json({ data: { vehiculo } });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const vehiculo = await vehiculoService.updateVehiculo(
      req.params.id,
      req.body as UpdateVehiculoInput,
    );
    res.status(200).json({ data: { vehiculo } });
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const vehiculo = await vehiculoService.deactivateVehiculo(req.params.id);
    res.status(200).json({ data: { vehiculo } });
  } catch (error) {
    next(error);
  }
}

export async function activate(req: Request, res: Response, next: NextFunction) {
  try {
    const vehiculo = await vehiculoService.reactivateVehiculo(req.params.id);
    res.status(200).json({ data: { vehiculo } });
  } catch (error) {
    next(error);
  }
}

export async function resumen(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await vehiculoService.getResumenVehiculos();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}
