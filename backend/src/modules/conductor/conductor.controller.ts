import { Request, Response, NextFunction } from "express";
import * as conductorService from "./conductor.service";
import {
  CreateConductorInput,
  listConductoresQuerySchema,
  UpdateConductorInput,
} from "./conductor.schema";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listConductoresQuerySchema.parse(req.query);
    const { conductores, pagination } = await conductorService.listConductores(query);
    res.status(200).json({ data: { conductores, pagination } });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const conductor = await conductorService.getConductorById(req.params.id);
    res.status(200).json({ data: { conductor } });
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const conductor = await conductorService.createConductor(
      req.body as CreateConductorInput,
    );
    res.status(201).json({ data: { conductor } });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const conductor = await conductorService.updateConductor(
      req.params.id,
      req.body as UpdateConductorInput,
    );
    res.status(200).json({ data: { conductor } });
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const conductor = await conductorService.deactivateConductor(req.params.id);
    res.status(200).json({ data: { conductor } });
  } catch (error) {
    next(error);
  }
}

export async function activate(req: Request, res: Response, next: NextFunction) {
  try {
    const conductor = await conductorService.reactivateConductor(req.params.id);
    res.status(200).json({ data: { conductor } });
  } catch (error) {
    next(error);
  }
}

export async function resumen(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await conductorService.getResumenConductores();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}
