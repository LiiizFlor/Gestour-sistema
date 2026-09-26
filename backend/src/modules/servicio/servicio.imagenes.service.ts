import fs from "fs";
import { ImagenServicio } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { NotFoundError, ValidationError } from "../../lib/errors";
import { rutaAbsolutaDeArchivo } from "../../middlewares/upload.middleware";

const MAX_IMAGENES_POR_SERVICIO = 10;

async function assertServicioExiste(servicioId: string): Promise<void> {
  const servicio = await prisma.servicio.findUnique({
    where: { id: servicioId },
    select: { id: true },
  });

  if (!servicio) {
    throw new NotFoundError("Servicio no encontrado");
  }
}

async function assertImagenPerteneceAServicio(
  servicioId: string,
  imagenId: string,
): Promise<ImagenServicio> {
  const imagen = await prisma.imagenServicio.findUnique({ where: { id: imagenId } });

  if (!imagen || imagen.servicioId !== servicioId) {
    throw new NotFoundError("Imagen no encontrada");
  }

  return imagen;
}

async function listarImagenes(servicioId: string): Promise<ImagenServicio[]> {
  return prisma.imagenServicio.findMany({
    where: { servicioId },
    orderBy: { orden: "asc" },
  });
}

async function borrarArchivoSiExiste(rutaRelativa: string): Promise<void> {
  try {
    await fs.promises.unlink(rutaAbsolutaDeArchivo(rutaRelativa));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error("No se pudo borrar el archivo de imagen:", error);
    }
  }
}

export async function agregarImagenes(
  servicioId: string,
  rutas: string[],
): Promise<ImagenServicio[]> {
  await assertServicioExiste(servicioId);

  const existentes = await prisma.imagenServicio.count({ where: { servicioId } });

  if (existentes + rutas.length > MAX_IMAGENES_POR_SERVICIO) {
    throw new ValidationError(
      `Un servicio admite un máximo de ${MAX_IMAGENES_POR_SERVICIO} imágenes`,
    );
  }

  const esPrimeraTanda = existentes === 0;

  await prisma.imagenServicio.createManyAndReturn({
    data: rutas.map((rutaArchivo, index) => ({
      servicioId,
      rutaArchivo,
      orden: existentes + index + 1,
      esPortada: esPrimeraTanda && index === 0,
    })),
  });

  return listarImagenes(servicioId);
}

export async function reordenarImagenes(
  servicioId: string,
  ids: string[],
): Promise<ImagenServicio[]> {
  await assertServicioExiste(servicioId);

  const existentes = await prisma.imagenServicio.findMany({ where: { servicioId } });
  const idsExistentes = new Set(existentes.map((imagen) => imagen.id));

  const mismoConjunto =
    ids.length === existentes.length && ids.every((id) => idsExistentes.has(id));

  if (!mismoConjunto) {
    throw new ValidationError(
      "La lista de imágenes no coincide con las imágenes actuales del servicio",
    );
  }

  await prisma.$transaction(
    ids.map((id, index) =>
      prisma.imagenServicio.update({ where: { id }, data: { orden: index + 1 } }),
    ),
  );

  return listarImagenes(servicioId);
}

export async function marcarPortada(
  servicioId: string,
  imagenId: string,
): Promise<ImagenServicio[]> {
  await assertImagenPerteneceAServicio(servicioId, imagenId);

  await prisma.$transaction([
    prisma.imagenServicio.updateMany({
      where: { servicioId },
      data: { esPortada: false },
    }),
    prisma.imagenServicio.update({
      where: { id: imagenId },
      data: { esPortada: true },
    }),
  ]);

  return listarImagenes(servicioId);
}

export async function eliminarImagen(
  servicioId: string,
  imagenId: string,
): Promise<ImagenServicio[]> {
  const imagen = await assertImagenPerteneceAServicio(servicioId, imagenId);

  await prisma.imagenServicio.delete({ where: { id: imagenId } });
  await borrarArchivoSiExiste(imagen.rutaArchivo);

  if (imagen.esPortada) {
    const restantes = await listarImagenes(servicioId);
    const nuevaPortada = restantes[0];

    if (nuevaPortada) {
      await prisma.imagenServicio.update({
        where: { id: nuevaPortada.id },
        data: { esPortada: true },
      });
    }
  }

  return listarImagenes(servicioId);
}
