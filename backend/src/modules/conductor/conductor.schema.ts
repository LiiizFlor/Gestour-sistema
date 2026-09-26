import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" || val === null ? undefined : val);

const emailField = z.preprocess(
  emptyToUndefined,
  z.string().trim().email("Email inválido").optional(),
);

const vencimientoLicenciaField = z.preprocess(
  emptyToUndefined,
  z.coerce.date().optional(),
);

export const createConductorSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  apellido: z.string().trim().min(1, "El apellido es obligatorio"),
  dni: z.string().trim().min(1, "El DNI es obligatorio"),
  telefono: z.string().trim().min(1, "El teléfono es obligatorio"),
  tipoLicencia: z.string().trim().min(1, "El tipo de licencia es obligatorio"),
  email: emailField,
  vencimientoLicencia: vencimientoLicenciaField,
});

export const updateConductorSchema = createConductorSchema.partial();

export const listConductoresQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  activo: z.preprocess((val) => {
    if (val === "true") return true;
    if (val === "false") return false;
    return val;
  }, z.boolean().optional()),
  vigenciaLicencia: z.preprocess(
    emptyToUndefined,
    z.enum(["vencida", "por_vencer", "vigente"]).optional(),
  ),
  ordenVencimiento: z.preprocess(emptyToUndefined, z.enum(["asc", "desc"]).optional()),
});

export type CreateConductorInput = z.infer<typeof createConductorSchema>;
export type UpdateConductorInput = z.infer<typeof updateConductorSchema>;
export type ListConductoresQuery = z.infer<typeof listConductoresQuerySchema>;
