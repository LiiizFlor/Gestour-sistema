-- CreateEnum
CREATE TYPE "EstadoSolicitud" AS ENUM ('PENDIENTE', 'COTIZADA', 'SENIADA', 'CONFIRMADA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "OrigenSolicitud" AS ENUM ('WEB', 'WHATSAPP', 'TELEFONO', 'PRESENCIAL');

-- CreateEnum
CREATE TYPE "MotivoCancelacion" AS ENUM ('DESISTIO', 'PRECIO', 'SIN_RESPUESTA', 'FECHA_VENCIDA', 'NO_SE_PRESENTO', 'OTRO');

-- CreateEnum
CREATE TYPE "Modalidad" AS ENUM ('PRIVADA', 'COMPARTIDA');

-- CreateEnum
CREATE TYPE "TipoPago" AS ENUM ('SENIA', 'SALDO');

-- CreateSequence
-- Correlativo del código legible de la solicitud (SOL-0001, SOL-0002, ...).
-- nextval() es atómico en Postgres, así que dos altas concurrentes nunca
-- reciben el mismo número.
CREATE SEQUENCE IF NOT EXISTS "solicitud_codigo_seq" START WITH 1 INCREMENT BY 1;

-- CreateTable
CREATE TABLE "solicitud" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "servicioId" TEXT NOT NULL,
    "origen" "OrigenSolicitud" NOT NULL,
    "estado" "EstadoSolicitud" NOT NULL DEFAULT 'PENDIENTE',
    "fechaTentativa" DATE NOT NULL,
    "cantidadPasajeros" INTEGER NOT NULL,
    "modalidad" "Modalidad",
    "montoCotizado" DECIMAL(12,2),
    "motivoCancelacion" "MotivoCancelacion",
    "creadaPorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "solicitud_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pasajero" (
    "id" TEXT NOT NULL,
    "solicitudId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "dni" TEXT NOT NULL,
    "fechaNacimiento" DATE NOT NULL,
    "telefono" TEXT,
    "email" TEXT,
    "esTitular" BOOLEAN NOT NULL DEFAULT false,
    "viaja" BOOLEAN NOT NULL DEFAULT true,
    "nacionalidadPaisId" TEXT NOT NULL,
    "residenciaPaisId" TEXT NOT NULL,
    "residenciaProvinciaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pasajero_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historial_estado_solicitud" (
    "id" TEXT NOT NULL,
    "solicitudId" TEXT NOT NULL,
    "estado" "EstadoSolicitud" NOT NULL,
    "usuarioId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historial_estado_solicitud_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pago" (
    "id" TEXT NOT NULL,
    "solicitudId" TEXT NOT NULL,
    "tipo" "TipoPago" NOT NULL,
    "monto" DECIMAL(12,2) NOT NULL,
    "fecha" DATE NOT NULL,
    "registradoPorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pago_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "solicitud_codigo_key" ON "solicitud"("codigo");

-- CreateIndex
CREATE INDEX "solicitud_estado_idx" ON "solicitud"("estado");

-- CreateIndex
CREATE INDEX "solicitud_fechaTentativa_idx" ON "solicitud"("fechaTentativa");

-- CreateIndex
CREATE INDEX "pasajero_solicitudId_idx" ON "pasajero"("solicitudId");

-- CreateIndex
CREATE INDEX "historial_estado_solicitud_solicitudId_idx" ON "historial_estado_solicitud"("solicitudId");

-- CreateIndex
CREATE INDEX "pago_solicitudId_idx" ON "pago"("solicitudId");

-- AddForeignKey
ALTER TABLE "solicitud" ADD CONSTRAINT "solicitud_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "servicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "solicitud" ADD CONSTRAINT "solicitud_creadaPorId_fkey" FOREIGN KEY ("creadaPorId") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pasajero" ADD CONSTRAINT "pasajero_solicitudId_fkey" FOREIGN KEY ("solicitudId") REFERENCES "solicitud"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pasajero" ADD CONSTRAINT "pasajero_nacionalidadPaisId_fkey" FOREIGN KEY ("nacionalidadPaisId") REFERENCES "pais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pasajero" ADD CONSTRAINT "pasajero_residenciaPaisId_fkey" FOREIGN KEY ("residenciaPaisId") REFERENCES "pais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pasajero" ADD CONSTRAINT "pasajero_residenciaProvinciaId_fkey" FOREIGN KEY ("residenciaProvinciaId") REFERENCES "provincia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historial_estado_solicitud" ADD CONSTRAINT "historial_estado_solicitud_solicitudId_fkey" FOREIGN KEY ("solicitudId") REFERENCES "solicitud"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historial_estado_solicitud" ADD CONSTRAINT "historial_estado_solicitud_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pago" ADD CONSTRAINT "pago_solicitudId_fkey" FOREIGN KEY ("solicitudId") REFERENCES "solicitud"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pago" ADD CONSTRAINT "pago_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
