import { Lugar, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { ConflictError, NotFoundError } from "../../lib/errors";
import { CreateLugarInput, ListLugaresQuery, UpdateLugarInput } from "./lugar.schema";

interface PaginatedLugares {
  lugares: Lugar[];
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
}

export interface ResumenLugares {
  total: number;
  activos: number;
  origenODestino: number;
  soloParada: number;
}

export async function listLugares(query: ListLugaresQuery): Promise<PaginatedLugares> {
  const { page, limit, search, activo, puedeSerOrigenODestino, puedeSerParada } = query;

  // AND explícito: mismo criterio que conductor/vehiculo, para que un futuro
  // filtro basado en OR no pise la cláusula OR de "search".
  const condiciones: Prisma.LugarWhereInput[] = [];

  if (activo !== undefined) {
    condiciones.push({ activo });
  }

  if (puedeSerOrigenODestino !== undefined) {
    condiciones.push({ puedeSerOrigenODestino });
  }

  if (puedeSerParada !== undefined) {
    condiciones.push({ puedeSerParada });
  }

  if (search) {
    condiciones.push({ nombre: { contains: search, mode: "insensitive" } });
  }

  const where: Prisma.LugarWhereInput = condiciones.length > 0 ? { AND: condiciones } : {};

  const [lugares, total] = await prisma.$transaction([
    prisma.lugar.findMany({
      where,
      orderBy: { nombre: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.lugar.count({ where }),
  ]);

  return {
    lugares,
    pagination: { total, page, totalPages: Math.ceil(total / limit) },
  };
}

export async function getLugarById(id: string): Promise<Lugar> {
  const lugar = await prisma.lugar.findUnique({ where: { id } });

  if (!lugar) {
    throw new NotFoundError("Lugar no encontrado");
  }

  return lugar;
}

async function assertNombreDisponible(nombre: string, excludeId?: string): Promise<void> {
  const existente = await prisma.lugar.findUnique({ where: { nombre } });

  if (!existente || existente.id === excludeId) {
    return;
  }

  if (!existente.activo) {
    throw new ConflictError(
      "Ya existe un lugar inactivo con ese nombre. Reactivalo en lugar de crear uno nuevo.",
    );
  }

  throw new ConflictError("Ya existe un lugar registrado con ese nombre");
}

export async function createLugar(input: CreateLugarInput): Promise<Lugar> {
  await assertNombreDisponible(input.nombre);

  return prisma.lugar.create({ data: input });
}

export async function updateLugar(id: string, input: UpdateLugarInput): Promise<Lugar> {
  await getLugarById(id);

  if (input.nombre) {
    await assertNombreDisponible(input.nombre, id);
  }

  return prisma.lugar.update({ where: { id }, data: input });
}

export async function deactivateLugar(id: string): Promise<Lugar> {
  await getLugarById(id);

  return prisma.lugar.update({ where: { id }, data: { activo: false } });
}

export async function reactivateLugar(id: string): Promise<Lugar> {
  await getLugarById(id);

  return prisma.lugar.update({ where: { id }, data: { activo: true } });
}

export async function getResumenLugares(): Promise<ResumenLugares> {
  const [total, activos, origenODestino, soloParada] = await prisma.$transaction([
    prisma.lugar.count(),
    prisma.lugar.count({ where: { activo: true } }),
    prisma.lugar.count({ where: { activo: true, puedeSerOrigenODestino: true } }),
    prisma.lugar.count({
      where: { activo: true, puedeSerOrigenODestino: false, puedeSerParada: true },
    }),
  ]);

  return { total, activos, origenODestino, soloParada };
}
