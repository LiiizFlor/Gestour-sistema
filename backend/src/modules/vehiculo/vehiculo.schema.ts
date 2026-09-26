import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" || val === null ? undefined : val);

const dominioField = z
  .string()
  .trim()
  .min(1, "El dominio es obligatorio")
  .transform((val) => val.toUpperCase().replace(/\s+/g, ""));

const fechaUltimoServiceField = z.preprocess(
  emptyToUndefined,
  z.coerce
    .date()
    .refine((fecha) => fecha <= new Date(), "La fecha de último service no puede ser futura")
    .optional(),
);

export const createVehiculoSchema = z.object({
  dominio: dominioField,
  marca: z.string().trim().min(1, "La marca es obligatoria"),
  modelo: z.string().trim().min(1, "El modelo es obligatorio"),
  tipo: z.enum(["AUTO", "CAMIONETA", "MINIBUS", "TRAFIC"]),
  capacidadPasajeros: z.coerce
    .number()
    .int("La capacidad debe ser un número entero")
    .min(1, "La capacidad mínima es 1 pasajero")
    .max(60, "La capacidad máxima es 60 pasajeros"),
  fechaUltimoService: fechaUltimoServiceField,
});

export const updateVehiculoSchema = createVehiculoSchema.partial();

export const listVehiculosQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  activo: z.preprocess((val) => {
    if (val === "true") return true;
    if (val === "false") return false;
    return val;
  }, z.boolean().optional()),
  tipo: z.preprocess(
    emptyToUndefined,
    z.enum(["AUTO", "CAMIONETA", "MINIBUS", "TRAFIC"]).optional(),
  ),
});

export type CreateVehiculoInput = z.infer<typeof createVehiculoSchema>;
export type UpdateVehiculoInput = z.infer<typeof updateVehiculoSchema>;
export type ListVehiculosQuery = z.infer<typeof listVehiculosQuerySchema>;
