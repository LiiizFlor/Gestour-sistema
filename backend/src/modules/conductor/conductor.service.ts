import { Conductor, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { ConflictError, NotFoundError } from "../../lib/errors";
import { DIAS_ALERTA_VENCIMIENTO_LICENCIA } from "../../config/umbrales";
import {
  CreateConductorInput,
  ListConductoresQuery,
  UpdateConductorInput,
} from "./conductor.schema";

interface PaginatedConductores {
  conductores: Conductor[];
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
}

export interface ResumenConductores {
  total: number;
  activos: number;
  inactivos: number;
  licenciasPorVencer: number;
}

function getVigenciaLicenciaWhere(
  vigencia: ListConductoresQuery["vigenciaLicencia"],
): Prisma.ConductorWhereInput {
  if (!vigencia) {
    return {};
  }

  const hoy = new Date();
  const limite = new Date();
  limite.setUTCDate(limite.getUTCDate() + DIAS_ALERTA_VENCIMIENTO_LICENCIA);

  if (vigencia === "vencida") {
    return { vencimientoLicencia: { lt: hoy } };
  }

  if (vigencia === "por_vencer") {
    return { vencimientoLicencia: { gte: hoy, lte: limite } };
  }

  // vigente: sin vencimiento cargado, o vencimiento más allá del umbral de alerta
  return { OR: [{ vencimientoLicencia: null }, { vencimientoLicencia: { gt: limite } }] };
}

export async function listConductores(
  query: ListConductoresQuery,
): Promise<PaginatedConductores> {
  const { page, limit, search, activo, vigenciaLicencia, ordenVencimiento } = query;

  // AND explícito: tanto "search" como "vigenciaLicencia=vigente" generan su
  // propia cláusula OR, y combinarlas por spread pisaría una con la otra.
  const condiciones: Prisma.ConductorWhereInput[] = [];

  if (activo !== undefined) {
    condiciones.push({ activo });
  }

  if (search) {
    condiciones.push({
      OR: [
        { nombre: { contains: search, mode: "insensitive" } },
        { apellido: { contains: search, mode: "insensitive" } },
        { dni: { contains: search, mode: "insensitive" } },
      ],
    });
  }

  if (vigenciaLicencia) {
    condiciones.push(getVigenciaLicenciaWhere(vigenciaLicencia));
  }

  const where: Prisma.ConductorWhereInput = condiciones.length > 0 ? { AND: condiciones } : {};

  const orderBy: Prisma.ConductorOrderByWithRelationInput = ordenVencimiento
    ? { vencimientoLicencia: { sort: ordenVencimiento, nulls: "last" } }
    : { apellido: "asc" };

  const [conductores, total] = await prisma.$transaction([
    prisma.conductor.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.conductor.count({ where }),
  ]);

  return {
    conductores,
    pagination: { total, page, totalPages: Math.ceil(total / limit) },
  };
}

export async function getConductorById(id: string): Promise<Conductor> {
  const conductor = await prisma.conductor.findUnique({ where: { id } });

  if (!conductor) {
    throw new NotFoundError("Guía no encontrado");
  }

  return conductor;
}

async function assertDniDisponible(dni: string, excludeId?: string): Promise<void> {
  const existente = await prisma.conductor.findUnique({ where: { dni } });

  if (!existente || existente.id === excludeId) {
    return;
  }

  if (!existente.activo) {
    throw new ConflictError(
      "Ya existe un guía inactivo con ese DNI. Reactivalo en lugar de crear uno nuevo.",
    );
  }

  throw new ConflictError("Ya existe un guía registrado con ese DNI");
}

export async function createConductor(input: CreateConductorInput): Promise<Conductor> {
  await assertDniDisponible(input.dni);

  return prisma.conductor.create({ data: input });
}

export async function updateConductor(
  id: string,
  input: UpdateConductorInput,
): Promise<Conductor> {
  await getConductorById(id);

  if (input.dni) {
    await assertDniDisponible(input.dni, id);
  }

  return prisma.conductor.update({ where: { id }, data: input });
}

export async function deactivateConductor(id: string): Promise<Conductor> {
  await getConductorById(id);

  return prisma.conductor.update({ where: { id }, data: { activo: false } });
}

export async function reactivateConductor(id: string): Promise<Conductor> {
  await getConductorById(id);

  return prisma.conductor.update({ where: { id }, data: { activo: true } });
}

export async function getResumenConductores(): Promise<ResumenConductores> {
  const limite = new Date();
  limite.setUTCDate(limite.getUTCDate() + DIAS_ALERTA_VENCIMIENTO_LICENCIA);

  const [total, activos, inactivos, licenciasPorVencer] = await prisma.$transaction([
    prisma.conductor.count(),
    prisma.conductor.count({ where: { activo: true } }),
    prisma.conductor.count({ where: { activo: false } }),
    prisma.conductor.count({
      where: { activo: true, vencimientoLicencia: { lte: limite } },
    }),
  ]);

  return { total, activos, inactivos, licenciasPorVencer };
}
