import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" || val === null ? undefined : val);

// Compartido por los seis endpoints: todos aceptan el mismo rango opcional,
// aunque con datos simulados todavía no cambia el resultado.
export const rangoFechasQuerySchema = z.object({
  fechaDesde: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  fechaHasta: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
});

export type RangoFechasQuery = z.infer<typeof rangoFechasQuerySchema>;
