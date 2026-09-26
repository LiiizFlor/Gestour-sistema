import { Prisma, Servicio } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { NotFoundError, ValidationError } from "../../lib/errors";
import {
  CreateServicioInput,
  ListServiciosQuery,
  UpdateServicioInput,
} from "./servicio.schema";

const listInclude = {
  origen: true,
  destino: true,
  imagenes: { where: { esPortada: true }, take: 1 },
  _count: { select: { paradas: true, imagenes: true } },
} satisfies Prisma.ServicioInclude;
type ServicioConLugares = Prisma.ServicioGetPayload<{ include: typeof listInclude }>;

const detalleInclude = {
  origen: true,
  destino: true,
  paradas: {
    orderBy: { orden: "asc" as const },
    include: { lugar: true },
  },
  preguntasFrecuentes: {
    orderBy: { orden: "asc" as const },
  },
  imagenes: {
    orderBy: { orden: "asc" as const },
  },
} satisfies Prisma.ServicioInclude;
export type ServicioDetalle = Prisma.ServicioGetPayload<{ include: typeof detalleInclude }>;

interface PaginatedServicios {
  servicios: ServicioConLugares[];
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
}

export interface ResumenServicios {
  total: number;
  activos: number;
  excursiones: number;
  traslados: number;
  sinImagenes: number;
}

export async function listServicios(query: ListServiciosQuery): Promise<PaginatedServicios> {
  const { page, limit, search, tipo, activo } = query;

  const condiciones: Prisma.ServicioWhereInput[] = [];

  if (activo !== undefined) {
    condiciones.push({ activo });
  }

  if (tipo) {
    condiciones.push({ tipo });
  }

  if (search) {
    condiciones.push({ nombre: { contains: search, mode: "insensitive" } });
  }

  const where: Prisma.ServicioWhereInput = condiciones.length > 0 ? { AND: condiciones } : {};

  const [servicios, total] = await prisma.$transaction([
    prisma.servicio.findMany({
      where,
      orderBy: { nombre: "asc" },
      skip: (page - 1) * limit,
      take: limit,
      include: listInclude,
    }),
    prisma.servicio.count({ where }),
  ]);

  return {
    servicios,
    pagination: { total, page, totalPages: Math.ceil(total / limit) },
  };
}

export async function getServicioById(
  id: string,
  opciones: { soloActivo?: boolean } = {},
): Promise<ServicioDetalle> {
  const servicio = await prisma.servicio.findUnique({
    where: { id },
    include: detalleInclude,
  });

  if (!servicio || (opciones.soloActivo && !servicio.activo)) {
    throw new NotFoundError("Servicio no encontrado");
  }

  return servicio;
}

async function assertLugarExistenteYActivo(lugarId: string, mensaje: string): Promise<void> {
  const lugar = await prisma.lugar.findUnique({ where: { id: lugarId } });

  if (!lugar || !lugar.activo) {
    throw new ValidationError(mensaje);
  }
}

async function validarReferencias(
  input: CreateServicioInput | UpdateServicioInput,
): Promise<void> {
  await assertLugarExistenteYActivo(
    input.origenId,
    "El origen tiene que ser un lugar existente y activo",
  );
  await assertLugarExistenteYActivo(
    input.destinoId,
    "El destino tiene que ser un lugar existente y activo",
  );

  for (const parada of input.paradas) {
    await assertLugarExistenteYActivo(
      parada.lugarId,
      "Cada parada tiene que referenciar un lugar existente y activo",
    );
  }
}

function datosEscalares(input: CreateServicioInput | UpdateServicioInput) {
  return {
    nombre: input.nombre,
    descripcion: input.descripcion,
    tipo: input.tipo,
    duracionMinutos: input.duracionMinutos,
    nivelDificultad: input.nivelDificultad ?? null,
    origenId: input.origenId,
    destinoId: input.destinoId,
    recomendaciones: input.recomendaciones,
    incluye: input.incluye,
    noIncluye: input.noIncluye,
    actividades: input.actividades,
    precaucionesSeguridad: input.precaucionesSeguridad,
    idiomas: input.idiomas,
    puntoDeEncuentro: input.puntoDeEncuentro ?? null,
  };
}

export async function createServicio(input: CreateServicioInput): Promise<ServicioDetalle> {
  await validarReferencias(input);

  return prisma.servicio.create({
    data: {
      ...datosEscalares(input),
      paradas: {
        create: input.paradas.map((parada) => ({
          lugarId: parada.lugarId,
          orden: parada.orden,
        })),
      },
      preguntasFrecuentes: {
        create: input.preguntasFrecuentes.map((pregunta) => ({
          pregunta: pregunta.pregunta,
          respuesta: pregunta.respuesta,
          orden: pregunta.orden,
        })),
      },
    },
    include: detalleInclude,
  });
}

export async function updateServicio(
  id: string,
  input: UpdateServicioInput,
): Promise<ServicioDetalle> {
  await getServicioById(id);
  await validarReferencias(input);

  return prisma.$transaction(async (tx) => {
    await tx.parada.deleteMany({ where: { servicioId: id } });
    await tx.preguntaFrecuente.deleteMany({ where: { servicioId: id } });

    return tx.servicio.update({
      where: { id },
      data: {
        ...datosEscalares(input),
        paradas: {
          create: input.paradas.map((parada) => ({
            lugarId: parada.lugarId,
            orden: parada.orden,
          })),
        },
        preguntasFrecuentes: {
          create: input.preguntasFrecuentes.map((pregunta) => ({
            pregunta: pregunta.pregunta,
            respuesta: pregunta.respuesta,
            orden: pregunta.orden,
          })),
        },
      },
      include: detalleInclude,
    });
  });
}

export async function deactivateServicio(id: string): Promise<Servicio> {
  await getServicioById(id);

  return prisma.servicio.update({ where: { id }, data: { activo: false } });
}

export async function reactivateServicio(id: string): Promise<Servicio> {
  await getServicioById(id);

  return prisma.servicio.update({ where: { id }, data: { activo: true } });
}

export async function getResumenServicios(): Promise<ResumenServicios> {
  const [total, activos, excursiones, traslados, sinImagenes] = await prisma.$transaction([
    prisma.servicio.count(),
    prisma.servicio.count({ where: { activo: true } }),
    prisma.servicio.count({ where: { activo: true, tipo: "EXCURSION" } }),
    prisma.servicio.count({ where: { activo: true, tipo: "TRASLADO" } }),
    prisma.servicio.count({ where: { activo: true, imagenes: { none: {} } } }),
  ]);

  return { total, activos, excursiones, traslados, sinImagenes };
}
