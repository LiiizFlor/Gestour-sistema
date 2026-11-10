import { Pais, Provincia } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { NotFoundError } from "../../lib/errors";

export const NOMBRE_ARGENTINA = "Argentina";
export const NOMBRE_OTRO = "Otro";

// "Otro" es un país más de la tabla, pero va siempre al final de la lista.
export async function listPaises(): Promise<Pais[]> {
  const paises = await prisma.pais.findMany({ orderBy: { nombre: "asc" } });
  return [
    ...paises.filter((pais) => pais.nombre !== NOMBRE_OTRO),
    ...paises.filter((pais) => pais.nombre === NOMBRE_OTRO),
  ];
}

let argentinaIdCache: string | null = null;

// La regla del DNI depende de si la nacionalidad es Argentina. El país se
// identifica por nombre, igual que la regla de provincia de residencia.
export async function getArgentinaId(): Promise<string | null> {
  if (argentinaIdCache) return argentinaIdCache;
  const argentina = await prisma.pais.findUnique({ where: { nombre: NOMBRE_ARGENTINA } });
  argentinaIdCache = argentina?.id ?? null;
  return argentinaIdCache;
}

export async function listProvinciasDePais(paisId: string): Promise<Provincia[]> {
  const pais = await prisma.pais.findUnique({ where: { id: paisId } });

  if (!pais) {
    throw new NotFoundError("País no encontrado");
  }

  return prisma.provincia.findMany({
    where: { paisId },
    orderBy: { nombre: "asc" },
  });
}
