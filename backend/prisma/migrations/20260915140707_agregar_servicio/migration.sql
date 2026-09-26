-- CreateEnum
CREATE TYPE "TipoServicio" AS ENUM ('EXCURSION', 'TRASLADO');

-- CreateEnum
CREATE TYPE "NivelDificultad" AS ENUM ('FACIL', 'MODERADA', 'DIFICIL');

-- CreateTable
CREATE TABLE "servicio" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "tipo" "TipoServicio" NOT NULL,
    "duracionMinutos" INTEGER NOT NULL,
    "nivelDificultad" "NivelDificultad",
    "origenId" TEXT NOT NULL,
    "destinoId" TEXT NOT NULL,
    "recomendaciones" TEXT[],
    "incluye" TEXT[],
    "noIncluye" TEXT[],
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "servicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parada" (
    "id" TEXT NOT NULL,
    "servicioId" TEXT NOT NULL,
    "lugarId" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,

    CONSTRAINT "parada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pregunta_frecuente" (
    "id" TEXT NOT NULL,
    "servicioId" TEXT NOT NULL,
    "pregunta" TEXT NOT NULL,
    "respuesta" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,

    CONSTRAINT "pregunta_frecuente_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "parada_servicioId_orden_key" ON "parada"("servicioId", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "pregunta_frecuente_servicioId_orden_key" ON "pregunta_frecuente"("servicioId", "orden");

-- AddForeignKey
ALTER TABLE "servicio" ADD CONSTRAINT "servicio_origenId_fkey" FOREIGN KEY ("origenId") REFERENCES "lugar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "servicio" ADD CONSTRAINT "servicio_destinoId_fkey" FOREIGN KEY ("destinoId") REFERENCES "lugar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parada" ADD CONSTRAINT "parada_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parada" ADD CONSTRAINT "parada_lugarId_fkey" FOREIGN KEY ("lugarId") REFERENCES "lugar"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pregunta_frecuente" ADD CONSTRAINT "pregunta_frecuente_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
