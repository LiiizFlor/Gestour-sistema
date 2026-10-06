import { prisma } from "../../lib/prisma";

export async function crearNotificacion(data: {
  tipo: string;
  titulo: string;
  mensaje: string;
  solicitudId?: string;
}): Promise<void> {
  await prisma.notificacion.create({
    data: {
      tipo: data.tipo,
      titulo: data.titulo,
      mensaje: data.mensaje,
      solicitudId: data.solicitudId ?? null,
    },
  });
}

export async function listNotificaciones() {
  return prisma.notificacion.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      solicitud: {
        select: {
          codigo: true,
          servicio: { select: { nombre: true } },
        },
      },
    },
  });
}

export async function marcarLeida(id: string) {
  return prisma.notificacion.update({
    where: { id },
    data: { leida: true },
  });
}

export async function marcarTodasLeidas() {
  return prisma.notificacion.updateMany({
    where: { leida: false },
    data: { leida: true },
  });
}

export async function countNoLeidas(): Promise<number> {
  return prisma.notificacion.count({ where: { leida: false } });
}