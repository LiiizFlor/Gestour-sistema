import fs from "fs";
import { Request, Response, NextFunction } from "express";
import * as imagenesService from "./servicio.imagenes.service";
import { ReordenarImagenesInput } from "./servicio.imagenes.schema";
import { rutaRelativaDeArchivo } from "../../middlewares/upload.middleware";
import { ValidationError } from "../../lib/errors";

async function limpiarArchivos(archivos: Express.Multer.File[]): Promise<void> {
  await Promise.all(
    archivos.map((archivo) => fs.promises.unlink(archivo.path).catch(() => undefined)),
  );
}

export async function subir(req: Request, res: Response, next: NextFunction) {
  const archivos = (req.files as Express.Multer.File[] | undefined) ?? [];

  try {
    if (archivos.length === 0) {
      throw new ValidationError("No se recibió ningún archivo");
    }

    const rutas = archivos.map((archivo) => rutaRelativaDeArchivo(archivo.filename));
    const imagenes = await imagenesService.agregarImagenes(req.params.id, rutas);
    res.status(201).json({ data: { imagenes } });
  } catch (error) {
    await limpiarArchivos(archivos);
    next(error);
  }
}

export async function reordenar(req: Request, res: Response, next: NextFunction) {
  try {
    const { ids } = req.body as ReordenarImagenesInput;
    const imagenes = await imagenesService.reordenarImagenes(req.params.id, ids);
    res.status(200).json({ data: { imagenes } });
  } catch (error) {
    next(error);
  }
}

export async function marcarPortada(req: Request, res: Response, next: NextFunction) {
  try {
    const imagenes = await imagenesService.marcarPortada(req.params.id, req.params.imagenId);
    res.status(200).json({ data: { imagenes } });
  } catch (error) {
    next(error);
  }
}

export async function eliminar(req: Request, res: Response, next: NextFunction) {
  try {
    const imagenes = await imagenesService.eliminarImagen(req.params.id, req.params.imagenId);
    res.status(200).json({ data: { imagenes } });
  } catch (error) {
    next(error);
  }
}
