-- CreateTable
CREATE TABLE "imagen_servicio" (
    "id" TEXT NOT NULL,
    "servicioId" TEXT NOT NULL,
    "rutaArchivo" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "esPortada" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "imagen_servicio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "imagen_servicio_servicioId_idx" ON "imagen_servicio"("servicioId");

-- AddForeignKey
ALTER TABLE "imagen_servicio" ADD CONSTRAINT "imagen_servicio_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
