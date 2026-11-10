import { Request, Response, NextFunction } from "express";
import * as solicitudService from "./solicitud.service";
import {
  ActualizarSolicitudInput,
  CancelarSolicitudInput,
  ConfirmarSolicitudInput,
  CotizarSolicitudInput,
  CrearSolicitudManualInput,
  CrearSolicitudPublicaInput,
  PagoTotalSolicitudInput,
  SenarSolicitudInput,
  listSolicitudesQuerySchema,
} from "./solicitud.schema";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const query = listSolicitudesQuerySchema.parse(req.query);
    const { solicitudes, pagination } = await solicitudService.listSolicitudes(query);
    res.status(200).json({ data: { solicitudes, pagination } });
  } catch (error) {
    next(error);
  }
}

export async function resumen(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await solicitudService.getResumenSolicitudes();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.getSolicitudById(req.params.id);
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.crearSolicitudManual(
      req.body as CrearSolicitudManualInput,
      req.user!.id,
    );
    res.status(201).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function crearPublico(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.crearSolicitudPublica(
      req.body as CrearSolicitudPublicaInput,
    );
    res.status(201).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.actualizarSolicitud(
      req.params.id,
      req.body as ActualizarSolicitudInput,
    );
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function cotizar(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.cotizarSolicitud(
      req.params.id,
      req.body as CotizarSolicitudInput,
      req.user!.id,
    );
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function cancelar(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.cancelarSolicitud(
      req.params.id,
      req.body as CancelarSolicitudInput,
      req.user!.id,
    );
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function senar(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.senarSolicitud(
      req.params.id,
      req.body as SenarSolicitudInput,
      req.user!.id,
    );
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function pagoTotal(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.registrarPagoTotal(
      req.params.id,
      req.body as PagoTotalSolicitudInput,
      req.user!.id,
    );
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function bajaPasajero(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.darDeBajaPasajero(
      req.params.id,
      req.params.pasajeroId,
    );
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}

export async function confirmar(req: Request, res: Response, next: NextFunction) {
  try {
    const solicitud = await solicitudService.confirmarSolicitud(
      req.params.id,
      req.body as ConfirmarSolicitudInput,
      req.user!.id,
    );
    res.status(200).json({ data: { solicitud } });
  } catch (error) {
    next(error);
  }
}
