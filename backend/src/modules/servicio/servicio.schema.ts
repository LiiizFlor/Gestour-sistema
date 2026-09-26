import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" || val === null ? undefined : val);

const itemListaSchema = z
  .array(z.string().trim().min(3, "Cada ítem debe tener al menos 3 caracteres"))
  .default([]);

const paradaInputSchema = z.object({
  lugarId: z.string().uuid("El lugar de la parada es inválido"),
  orden: z.coerce.number().int().min(1, "El orden de la parada tiene que ser 1 o mayor"),
});

const preguntaFrecuenteInputSchema = z.object({
  pregunta: z.string().trim().min(1, "La pregunta es obligatoria"),
  respuesta: z.string().trim().min(1, "La respuesta es obligatoria"),
  orden: z.coerce.number().int().min(1, "El orden de la pregunta tiene que ser 1 o mayor"),
});

function tieneOrdenCorrelativo(items: { orden: number }[]): boolean {
  const ordenes = items.map((item) => item.orden).sort((a, b) => a - b);
  return ordenes.every((orden, index) => orden === index + 1);
}

export const createServicioSchema = z
  .object({
    nombre: z.string().trim().min(1, "El nombre es obligatorio"),
    descripcion: z.string().trim().min(1, "La descripción es obligatoria"),
    tipo: z.enum(["EXCURSION", "TRASLADO"]),
    duracionMinutos: z.coerce
      .number()
      .int("La duración debe ser un número entero")
      .min(1, "La duración tiene que ser mayor a 0"),
    nivelDificultad: z.preprocess(
      emptyToUndefined,
      z.enum(["FACIL", "MODERADA", "DIFICIL"]).optional(),
    ),
    origenId: z.string().uuid("El origen es inválido"),
    destinoId: z.string().uuid("El destino es inválido"),
    recomendaciones: itemListaSchema,
    incluye: itemListaSchema,
    noIncluye: itemListaSchema,
    actividades: itemListaSchema,
    precaucionesSeguridad: itemListaSchema,
    idiomas: itemListaSchema,
    puntoDeEncuentro: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
    paradas: z.array(paradaInputSchema).default([]),
    preguntasFrecuentes: z.array(preguntaFrecuenteInputSchema).default([]),
  })
  .superRefine((data, ctx) => {
    if (data.origenId === data.destinoId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El origen y el destino tienen que ser distintos",
        path: ["destinoId"],
      });
    }

    if (data.tipo === "TRASLADO") {
      if (data.nivelDificultad) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Un traslado no tiene nivel de dificultad",
          path: ["nivelDificultad"],
        });
      }
      if (data.paradas.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Un traslado no admite paradas intermedias",
          path: ["paradas"],
        });
      }
    }

    if (data.tipo === "EXCURSION" && !data.nivelDificultad) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El nivel de dificultad es obligatorio para una excursión",
        path: ["nivelDificultad"],
      });
    }

    if (data.paradas.length > 0 && !tieneOrdenCorrelativo(data.paradas)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El orden de las paradas tiene que ser correlativo, empezando en 1",
        path: ["paradas"],
      });
    }

    if (
      data.preguntasFrecuentes.length > 0 &&
      !tieneOrdenCorrelativo(data.preguntasFrecuentes)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El orden de las preguntas frecuentes tiene que ser correlativo, empezando en 1",
        path: ["preguntasFrecuentes"],
      });
    }
  });

// Sin .partial(): paradas y preguntas frecuentes se reemplazan por completo
// en cada modificación, así que la edición manda el objeto entero.
export const updateServicioSchema = createServicioSchema;

export const listServiciosQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  tipo: z.preprocess(emptyToUndefined, z.enum(["EXCURSION", "TRASLADO"]).optional()),
  activo: z.preprocess((val) => {
    if (val === "true") return true;
    if (val === "false") return false;
    return val;
  }, z.boolean().optional()),
});

export type CreateServicioInput = z.infer<typeof createServicioSchema>;
export type UpdateServicioInput = z.infer<typeof updateServicioSchema>;
export type ListServiciosQuery = z.infer<typeof listServiciosQuerySchema>;
