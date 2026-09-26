import { Prisma, Vehiculo } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { ConflictError, NotFoundError } from "../../lib/errors";
import { MESES_ALERTA_SERVICE_VEHICULO } from "../../config/umbrales";
import {
  CreateVehiculoInput,
  ListVehiculosQuery,
  UpdateVehiculoInput,
} from "./vehiculo.schema";

interface PaginatedVehiculos {
  vehiculos: Vehiculo[];
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
}

export interface ResumenVehiculos {
  total: number;
  activos: number;
  inactivos: number;
  capacidadTotalFlotaActiva: number;
  serviceVencido: number;
}

export async function listVehiculos(query: ListVehiculosQuery): Promise<PaginatedVehiculos> {
  const { page, limit, search, activo, tipo } = query;

  // AND explícito: si en el futuro se suma otro filtro basado en OR, evita
  // que un spread pise la cláusula OR de "search" (mismo criterio que conductor).
  const condiciones: Prisma.VehiculoWhereInput[] = [];

  if (activo !== undefined) {
    condiciones.push({ activo });
  }

  if (tipo) {
    condiciones.push({ tipo });
  }

  if (search) {
    condiciones.push({
      OR: [
        { dominio: { contains: search, mode: "insensitive" } },
        { marca: { contains: search, mode: "insensitive" } },
        { modelo: { contains: search, mode: "insensitive" } },
      ],
    });
  }

  const where: Prisma.VehiculoWhereInput = condiciones.length > 0 ? { AND: condiciones } : {};

  const [vehiculos, total] = await prisma.$transaction([
    prisma.vehiculo.findMany({
      where,
      orderBy: { dominio: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.vehiculo.count({ where }),
  ]);

  return {
    vehiculos,
    pagination: { total, page, totalPages: Math.ceil(total / limit) },
  };
}

export async function getVehiculoById(id: string): Promise<Vehiculo> {
  const vehiculo = await prisma.vehiculo.findUnique({ where: { id } });

  if (!vehiculo) {
    throw new NotFoundError("Vehículo no encontrado");
  }

  return vehiculo;
}

async function assertDominioDisponible(dominio: string, excludeId?: string): Promise<void> {
  const existente = await prisma.vehiculo.findUnique({ where: { dominio } });

  if (!existente || existente.id === excludeId) {
    return;
  }

  if (!existente.activo) {
    throw new ConflictError(
      "Ya existe un vehículo inactivo con ese dominio. Reactivalo en lugar de crear uno nuevo.",
    );
  }

  throw new ConflictError("Ya existe un vehículo registrado con ese dominio");
}

export async function createVehiculo(input: CreateVehiculoInput): Promise<Vehiculo> {
  await assertDominioDisponible(input.dominio);

  return prisma.vehiculo.create({ data: input });
}

export async function updateVehiculo(
  id: string,
  input: UpdateVehiculoInput,
): Promise<Vehiculo> {
  await getVehiculoById(id);

  if (input.dominio) {
    await assertDominioDisponible(input.dominio, id);
  }

  return prisma.vehiculo.update({ where: { id }, data: input });
}

export async function deactivateVehiculo(id: string): Promise<Vehiculo> {
  await getVehiculoById(id);

  return prisma.vehiculo.update({ where: { id }, data: { activo: false } });
}

export async function reactivateVehiculo(id: string): Promise<Vehiculo> {
  await getVehiculoById(id);

  return prisma.vehiculo.update({ where: { id }, data: { activo: true } });
}

export async function getResumenVehiculos(): Promise<ResumenVehiculos> {
  const limite = new Date();
  limite.setUTCMonth(limite.getUTCMonth() - MESES_ALERTA_SERVICE_VEHICULO);

  const [total, activos, inactivos, capacidad, serviceVencido] = await prisma.$transaction([
    prisma.vehiculo.count(),
    prisma.vehiculo.count({ where: { activo: true } }),
    prisma.vehiculo.count({ where: { activo: false } }),
    prisma.vehiculo.aggregate({
      where: { activo: true },
      _sum: { capacidadPasajeros: true },
    }),
    prisma.vehiculo.count({
      where: {
        activo: true,
        OR: [{ fechaUltimoService: null }, { fechaUltimoService: { lt: limite } }],
      },
    }),
  ]);

  return {
    total,
    activos,
    inactivos,
    capacidadTotalFlotaActiva: capacidad._sum.capacidadPasajeros ?? 0,
    serviceVencido,
  };
}
