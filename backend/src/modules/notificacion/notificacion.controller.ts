import { Request, Response } from "express";
import * as notificacionService from "./notificacion.service";

export async function list(req: Request, res: Response) {
  const notificaciones = await notificacionService.listNotificaciones();
  res.json({ data:{ notificaciones } });
}

export async function countNoLeidas(req: Request, res: Response) {
  const count = await notificacionService.countNoLeidas();
  res.json({ data: { count } });
}

export async function marcarLeida(req: Request, res: Response) {
  const { id } = req.params;
  const notificacion = await notificacionService.marcarLeida(id);
  res.json({ data: { notificacion } });
}

export async function marcarTodasLeidas(req: Request, res: Response) {
  await notificacionService.marcarTodasLeidas();
  res.json({ data: { ok: true } });
}