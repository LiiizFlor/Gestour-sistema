import { z } from "zod";

export const reordenarImagenesSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "Tiene que venir al menos un id"),
});

export type ReordenarImagenesInput = z.infer<typeof reordenarImagenesSchema>;
