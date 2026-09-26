import { EstadoViaje, Modalidad, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors";
import {
  ActualizarAsignacionInput,
  ActualizarEstadoViajeInput,
  CompartidosDisponiblesQuery,
  ListViajesQuery,
} from "./viaje.schema";

const listInclude = {
  servicio: { select: { id: true, nombre: true, tipo: true } },
  asignaciones: { select: { id: true } },
  solicitudes: { select: { cantidadPasajeros: true } },
} satisfies Prisma.ViajeInclude;
type ViajeListRow = Prisma.ViajeGetPayload<{ include: typeof listInclude }>;
export type ViajeListItem = Omit<ViajeListRow, "asignaciones" | "solicitudes"> & {
  cantidadVehiculos: number;
  cantidadSolicitudes: number;
  totalPasajeros: number;
};

const detalleInclude = {
  servicio: true,
  asignaciones: { include: { vehiculo: true, conductor: true } },
  solicitudes: {
    select: {
      id: true,
      codigo: true,
      estado: true,
      cantidadPasajeros: true,
      pasajeros: {
        where: { esTitular: true },
        take: 1,
        select: { nombre: true, apellido: true },
      },
    },
  },
} satisfies Prisma.ViajeInclude;
export type ViajeDetalle = Prisma.ViajeGetPayload<{ include: typeof detalleInclude }> & {
  capacidadTotal: number;
  pasajerosOcupados: number;
};

interface PaginatedViajes {
  viajes: ViajeListItem[];
  pagination: { total: number; page: number; totalPages: number };
}

export interface AsignacionesEnFecha {
  vehiculoIds: Set<string>;
  conductorIds: Set<string>;
}

// Cliente de Prisma o de una transacción en curso. Todas las consultas de
// disponibilidad lo aceptan opcionalmente para que la acción de señar pueda
// ejecutarlas dentro de su propia transacción (mismo commit atómico que la
// creación del viaje, la asignación y el pago), sin duplicar esta lógica.
type Db = typeof prisma | Prisma.TransactionClient;

// Un vehículo o un conductor no pueden estar asignados a dos viajes
// PROGRAMADOs de la misma fecha. Se centraliza acá porque la acción de
// señar la necesita para validar una asignación antes de confirmarla.
export async function getAsignacionesEnFecha(
  fecha: Date,
  db: Db = prisma,
): Promise<AsignacionesEnFecha> {
  const asignaciones = await db.asignacionVehiculo.findMany({
    where: { viaje: { estado: "PROGRAMADO", fecha } },
    select: { vehiculoId: true, conductorId: true },
  });

  return {
    vehiculoIds: new Set(asignaciones.map((a) => a.vehiculoId)),
    conductorIds: new Set(asignaciones.map((a) => a.conductorId)),
  };
}

export async function getVehiculosDisponibles(fecha: Date, db: Db = prisma) {
  const { vehiculoIds } = await getAsignacionesEnFecha(fecha, db);
  return db.vehiculo.findMany({
    where: { activo: true, id: { notIn: [...vehiculoIds] } },
    orderBy: { dominio: "asc" },
  });
}

export async function getConductoresDisponibles(fecha: Date, db: Db = prisma) {
  const { conductorIds } = await getAsignacionesEnFecha(fecha, db);
  return db.conductor.findMany({
    where: { activo: true, id: { notIn: [...conductorIds] } },
    orderBy: { apellido: "asc" },
  });
}

export interface ViajeCompartidoDisponible {
  id: string;
  fecha: Date;
  modalidad: Modalidad;
  estado: EstadoViaje;
  observaciones: string | null;
  capacidadTotal: number;
  pasajerosOcupados: number;
  asientosLibres: number;
  entra?: boolean;
}

async function assertServicioExiste(servicioId: string, db: Db): Promise<void> {
  const servicio = await db.servicio.findUnique({ where: { id: servicioId } });

  if (!servicio) {
    throw new ValidationError(
      "El servicio tiene que ser un servicio existente",
      undefined,
      "servicioId",
    );
  }
}

export async function getCompartidosDisponibles(
  query: CompartidosDisponiblesQuery,
  db: Db = prisma,
): Promise<ViajeCompartidoDisponible[]> {
  const { servicioId, fecha, pasajeros } = query;

  await assertServicioExiste(servicioId, db);

  const viajes = await db.viaje.findMany({
    where: { servicioId, fecha, estado: "PROGRAMADO", modalidad: "COMPARTIDA" },
    include: {
      asignaciones: { include: { vehiculo: { select: { capacidadPasajeros: true } } } },
      // La seña no se reintegra, pero una solicitud cancelada no reserva
      // lugar: solo las no canceladas cuentan como pasajeros ya ocupados.
      solicitudes: {
        where: { estado: { not: "CANCELADA" } },
        select: { cantidadPasajeros: true },
      },
    },
  });

  return viajes.map((viaje) => {
    const capacidadTotal = viaje.asignaciones.reduce(
      (acc, asignacion) => acc + asignacion.vehiculo.capacidadPasajeros,
      0,
    );
    const pasajerosOcupados = viaje.solicitudes.reduce(
      (acc, solicitud) => acc + solicitud.cantidadPasajeros,
      0,
    );
    const asientosLibres = capacidadTotal - pasajerosOcupados;

    return {
      id: viaje.id,
      fecha: viaje.fecha,
      modalidad: viaje.modalidad,
      estado: viaje.estado,
      observaciones: viaje.observaciones,
      capacidadTotal,
      pasajerosOcupados,
      asientosLibres,
      ...(pasajeros !== undefined ? { entra: asientosLibres >= pasajeros } : {}),
    };
  });
}

export async function listViajes(query: ListViajesQuery): Promise<PaginatedViajes> {
  const { page, limit, estado, servicioId, fechaDesde, fechaHasta, ordenFecha } = query;

  const condiciones: Prisma.ViajeWhereInput[] = [];

  if (estado) {
    condiciones.push({ estado });
  }

  if (servicioId) {
    condiciones.push({ servicioId });
  }

  if (fechaDesde || fechaHasta) {
    condiciones.push({
      fecha: {
        ...(fechaDesde ? { gte: fechaDesde } : {}),
        ...(fechaHasta ? { lte: fechaHasta } : {}),
      },
    });
  }

  const where: Prisma.ViajeWhereInput = condiciones.length > 0 ? { AND: condiciones } : {};

  const [viajes, total] = await prisma.$transaction([
    prisma.viaje.findMany({
      where,
      orderBy: { fecha: ordenFecha },
      skip: (page - 1) * limit,
      take: limit,
      include: listInclude,
    }),
    prisma.viaje.count({ where }),
  ]);

  const viajesConTotales: ViajeListItem[] = viajes.map(({ asignaciones, solicitudes, ...resto }) => ({
    ...resto,
    cantidadVehiculos: asignaciones.length,
    cantidadSolicitudes: solicitudes.length,
    totalPasajeros: solicitudes.reduce((acc, solicitud) => acc + solicitud.cantidadPasajeros, 0),
  }));

  return {
    viajes: viajesConTotales,
    pagination: { total, page, totalPages: Math.max(Math.ceil(total / limit), 1) },
  };
}

export async function getViajeById(id: string): Promise<ViajeDetalle> {
  const viaje = await prisma.viaje.findUnique({ where: { id }, include: detalleInclude });

  if (!viaje) {
    throw new NotFoundError("Viaje no encontrado");
  }

  const capacidadTotal = viaje.asignaciones.reduce(
    (acc, asignacion) => acc + asignacion.vehiculo.capacidadPasajeros,
    0,
  );
  // La seña no se reintegra, pero una solicitud cancelada no ocupa lugar:
  // igual que en getCompartidosDisponibles, solo las no canceladas cuentan.
  const pasajerosOcupados = viaje.solicitudes
    .filter((solicitud) => solicitud.estado !== "CANCELADA")
    .reduce((acc, solicitud) => acc + solicitud.cantidadPasajeros, 0);

  return { ...viaje, capacidadTotal, pasajerosOcupados };
}

// Mismo lock que usa señar sobre la propia fila del viaje: dos
// reasignaciones concurrentes eligiendo el mismo vehículo o conductor para
// este viaje no deben poder pisarse, ya que la validación de disponibilidad
// lee y escribe en pasos separados.
async function bloquearViajeParaActualizar(
  tx: Prisma.TransactionClient,
  viajeId: string,
): Promise<void> {
  await tx.$queryRaw`SELECT id FROM viaje WHERE id = ${viajeId} FOR UPDATE`;
}

export async function actualizarAsignacionViaje(
  viajeId: string,
  input: ActualizarAsignacionInput,
): Promise<ViajeDetalle> {
  await prisma.$transaction(async (tx) => {
    await bloquearViajeParaActualizar(tx, viajeId);

    const viaje = await tx.viaje.findUnique({
      where: { id: viajeId },
      include: { asignaciones: true },
    });

    if (!viaje) {
      throw new NotFoundError("Viaje no encontrado");
    }

    let asignacionActual = null as (typeof viaje.asignaciones)[number] | null;

    if (input.asignacionId) {
      asignacionActual = viaje.asignaciones.find((a) => a.id === input.asignacionId) ?? null;
      if (!asignacionActual) {
        throw new ValidationError(
          "La asignación indicada no pertenece a este viaje",
          undefined,
          "asignacionId",
        );
      }
    } else if (viaje.asignaciones.length > 1) {
      throw new ValidationError(
        "El viaje tiene más de una asignación: indicá cuál reemplazar",
        undefined,
        "asignacionId",
      );
    } else {
      asignacionActual = viaje.asignaciones[0] ?? null;
    }

    if (!input.vehiculoId && !input.conductorId) {
      if (asignacionActual) {
        await tx.asignacionVehiculo.delete({ where: { id: asignacionActual.id } });
      }
      return;
    }

    // El schema ya garantiza que acá vehiculoId y conductorId vienen juntos.
    const { vehiculoIds, conductorIds } = await getAsignacionesEnFecha(viaje.fecha, tx);
    if (asignacionActual) {
      vehiculoIds.delete(asignacionActual.vehiculoId);
      conductorIds.delete(asignacionActual.conductorId);
    }

    if (vehiculoIds.has(input.vehiculoId!)) {
      throw new ConflictError(
        "El vehículo elegido ya está asignado a otro viaje programado esa fecha",
      );
    }
    if (conductorIds.has(input.conductorId!)) {
      throw new ConflictError(
        "El guía elegido ya está asignado a otro viaje programado esa fecha",
      );
    }

    if (asignacionActual) {
      await tx.asignacionVehiculo.update({
        where: { id: asignacionActual.id },
        data: { vehiculoId: input.vehiculoId!, conductorId: input.conductorId! },
      });
    } else {
      await tx.asignacionVehiculo.create({
        data: { viajeId, vehiculoId: input.vehiculoId!, conductorId: input.conductorId! },
      });
    }
  });

  return getViajeById(viajeId);
}

export async function actualizarEstadoViaje(
  viajeId: string,
  input: ActualizarEstadoViajeInput,
): Promise<ViajeDetalle> {
  const viaje = await prisma.viaje.findUnique({ where: { id: viajeId } });

  if (!viaje) {
    throw new NotFoundError("Viaje no encontrado");
  }

  if (viaje.estado !== "PROGRAMADO") {
    throw new ConflictError(`No se puede cambiar el estado de un viaje ${viaje.estado}`);
  }

  await prisma.viaje.update({ where: { id: viajeId }, data: { estado: input.estado } });

  return getViajeById(viajeId);
}
