import { Pais, Provincia } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { NotFoundError } from "../../lib/errors";

export async function listPaises(): Promise<Pais[]> {
  return prisma.pais.findMany({ orderBy: { nombre: "asc" } });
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
