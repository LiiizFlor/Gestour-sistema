-- CreateEnum
CREATE TYPE "EstadoViaje" AS ENUM ('PROGRAMADO', 'REALIZADO', 'CANCELADO');

-- AlterTable
ALTER TABLE "solicitud" ADD COLUMN     "viajeId" TEXT;

-- CreateTable
CREATE TABLE "viaje" (
    "id" TEXT NOT NULL,
    "servicioId" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "modalidad" "Modalidad" NOT NULL,
    "estado" "EstadoViaje" NOT NULL DEFAULT 'PROGRAMADO',
    "observaciones" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "viaje_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignacion_vehiculo" (
    "id" TEXT NOT NULL,
    "viajeId" TEXT NOT NULL,
    "vehiculoId" TEXT NOT NULL,
    "conductorId" TEXT NOT NULL,

    CONSTRAINT "asignacion_vehiculo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "viaje_servicioId_fecha_idx" ON "viaje"("servicioId", "fecha");

-- CreateIndex
CREATE INDEX "viaje_estado_fecha_idx" ON "viaje"("estado", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "asignacion_vehiculo_viajeId_vehiculoId_key" ON "asignacion_vehiculo"("viajeId", "vehiculoId");

-- CreateIndex
CREATE INDEX "solicitud_viajeId_idx" ON "solicitud"("viajeId");

-- AddForeignKey
ALTER TABLE "solicitud" ADD CONSTRAINT "solicitud_viajeId_fkey" FOREIGN KEY ("viajeId") REFERENCES "viaje"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viaje" ADD CONSTRAINT "viaje_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignacion_vehiculo" ADD CONSTRAINT "asignacion_vehiculo_viajeId_fkey" FOREIGN KEY ("viajeId") REFERENCES "viaje"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignacion_vehiculo" ADD CONSTRAINT "asignacion_vehiculo_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "vehiculo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignacion_vehiculo" ADD CONSTRAINT "asignacion_vehiculo_conductorId_fkey" FOREIGN KEY ("conductorId") REFERENCES "conductor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
