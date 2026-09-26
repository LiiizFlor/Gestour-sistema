import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" || val === null ? undefined : val);

const booleanQueryParam = z.preprocess((val) => {
  if (val === "true") return true;
  if (val === "false") return false;
  return val;
}, z.boolean().optional());

export const createLugarSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  provincia: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  latitud: z.coerce
    .number()
    .min(-90, "La latitud debe estar entre -90 y 90")
    .max(90, "La latitud debe estar entre -90 y 90"),
  longitud: z.coerce
    .number()
    .min(-180, "La longitud debe estar entre -180 y 180")
    .max(180, "La longitud debe estar entre -180 y 180"),
  puedeSerOrigenODestino: z.coerce.boolean().optional(),
  puedeSerParada: z.coerce.boolean().optional(),
});

export const updateLugarSchema = createLugarSchema.partial();

export const listLugaresQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  activo: booleanQueryParam,
  puedeSerOrigenODestino: booleanQueryParam,
  puedeSerParada: booleanQueryParam,
});

export type CreateLugarInput = z.infer<typeof createLugarSchema>;
export type UpdateLugarInput = z.infer<typeof updateLugarSchema>;
export type ListLugaresQuery = z.infer<typeof listLugaresQuerySchema>;
