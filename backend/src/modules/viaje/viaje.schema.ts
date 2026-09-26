import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" || val === null ? undefined : val);

function inicioDeHoy(): Date {
  const hoy = new Date();
  hoy.setUTCHours(0, 0, 0, 0);
  return hoy;
}

const fechaNoPasadaSchema = z.coerce.date().refine((f) => f >= inicioDeHoy(), {
  message: "La fecha no puede ser anterior a hoy",
});

export const disponibilidadFechaQuerySchema = z.object({
  fecha: fechaNoPasadaSchema,
});

export const compartidosDisponiblesQuerySchema = z.object({
  servicioId: z.string().uuid("El servicio es inválido"),
  fecha: fechaNoPasadaSchema,
  pasajeros: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
});

export const listViajesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  estado: z.preprocess(
    emptyToUndefined,
    z.enum(["PROGRAMADO", "REALIZADO", "CANCELADO"]).optional(),
  ),
  servicioId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  fechaDesde: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  fechaHasta: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  ordenFecha: z.enum(["asc", "desc"]).default("desc"),
});

export const actualizarAsignacionSchema = z
  .object({
    vehiculoId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
    conductorId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
    asignacionId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  })
  .superRefine((data, ctx) => {
    if ((data.vehiculoId && !data.conductorId) || (!data.vehiculoId && data.conductorId)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El vehículo y el guía se asignan juntos",
        path: data.vehiculoId ? ["conductorId"] : ["vehiculoId"],
      });
    }
  });

export const actualizarEstadoViajeSchema = z.object({
  estado: z.enum(["REALIZADO", "CANCELADO"]),
});

export type DisponibilidadFechaQuery = z.infer<typeof disponibilidadFechaQuerySchema>;
export type CompartidosDisponiblesQuery = z.infer<typeof compartidosDisponiblesQuerySchema>;
export type ListViajesQuery = z.infer<typeof listViajesQuerySchema>;
export type ActualizarAsignacionInput = z.infer<typeof actualizarAsignacionSchema>;
export type ActualizarEstadoViajeInput = z.infer<typeof actualizarEstadoViajeSchema>;
