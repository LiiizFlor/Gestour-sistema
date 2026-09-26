import { z } from "zod";

const emptyToUndefined = (val: unknown) => (val === "" || val === null ? undefined : val);

function inicioDeHoy(): Date {
  const hoy = new Date();
  hoy.setUTCHours(0, 0, 0, 0);
  return hoy;
}

function tieneDosDecimales(n: number): boolean {
  return Math.round(n * 100) / 100 === n;
}

const pasajeroInputSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  apellido: z.string().trim().min(1, "El apellido es obligatorio"),
  dni: z.string().trim().min(1, "El DNI es obligatorio"),
  fechaNacimiento: z.coerce.date().refine((f) => f <= new Date(), {
    message: "La fecha de nacimiento no puede ser futura",
  }),
  telefono: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  email: z.preprocess(emptyToUndefined, z.string().trim().email("El email no es válido").optional()),
  esTitular: z.boolean().default(false),
  viaja: z.boolean().default(true),
  nacionalidadPaisId: z.string().uuid("La nacionalidad es inválida"),
  residenciaPaisId: z.string().uuid("El país de residencia es inválido"),
  residenciaProvinciaId: z.preprocess(emptyToUndefined, z.string().uuid().nullable().optional()),
});

export type PasajeroInput = z.infer<typeof pasajeroInputSchema>;

function validarPasajerosYCantidad(
  data: { cantidadPasajeros: number; pasajeros: PasajeroInput[] },
  ctx: z.RefinementCtx,
) {
  const viajan = data.pasajeros.filter((p) => p.viaja).length;
  if (viajan !== data.cantidadPasajeros) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `cantidadPasajeros (${data.cantidadPasajeros}) debe coincidir con la cantidad de pasajeros que viajan (${viajan})`,
      path: ["cantidadPasajeros"],
    });
  }

  const titulares = data.pasajeros.filter((p) => p.esTitular);
  if (titulares.length !== 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Debe haber exactamente un pasajero titular",
      path: ["pasajeros"],
    });
  }

  const indiceTitular = data.pasajeros.findIndex((p) => p.esTitular);
  const titular = titulares[0];
  if (titular) {
    if (!titular.telefono) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El titular debe indicar teléfono",
        path: ["pasajeros", indiceTitular, "telefono"],
      });
    }
    if (!titular.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El titular debe indicar email",
        path: ["pasajeros", indiceTitular, "email"],
      });
    }
  }
}

const camposComunesSolicitud = z.object({
  servicioId: z.string().uuid("El servicio es inválido"),
  fechaTentativa: z.coerce.date().refine((f) => f >= inicioDeHoy(), {
    message: "La fecha tentativa no puede ser anterior a hoy",
  }),
  cantidadPasajeros: z.coerce.number().int().min(1).max(60),
  pasajeros: z.array(pasajeroInputSchema).min(1, "Debe haber al menos un pasajero"),
});

export const crearSolicitudPublicaSchema = camposComunesSolicitud.superRefine(
  validarPasajerosYCantidad,
);

// El origen web lo fija el backend; acá el administrativo elige por cuál
// canal llegó el cliente, y WEB queda afuera del enum a propósito.
export const crearSolicitudManualSchema = camposComunesSolicitud
  .extend({ origen: z.enum(["WHATSAPP", "TELEFONO", "PRESENCIAL"]) })
  .superRefine(validarPasajerosYCantidad);

export const actualizarSolicitudSchema = camposComunesSolicitud.superRefine(
  validarPasajerosYCantidad,
);

export const cotizarSolicitudSchema = z.object({
  montoCotizado: z.coerce
    .number()
    .positive("El monto cotizado debe ser positivo")
    .refine(tieneDosDecimales, "El monto cotizado admite hasta dos decimales"),
  modalidad: z.enum(["PRIVADA", "COMPARTIDA"]),
});

export const senarSolicitudSchema = z
  .object({
    montoSenia: z.coerce
      .number()
      .positive("El monto de la seña debe ser positivo")
      .refine(tieneDosDecimales, "El monto de la seña admite hasta dos decimales"),
    fechaPago: z.coerce.date().refine((f) => f <= new Date(), {
      message: "La fecha de pago no puede ser futura",
    }),
    viajeId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
    vehiculoId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
    conductorId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
    fechaViaje: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  })
  .superRefine((data, ctx) => {
    if (data.viajeId) {
      if (data.vehiculoId || data.conductorId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "No se asigna vehículo ni guía al sumarse a un viaje existente",
          path: ["viajeId"],
        });
      }
      if (data.fechaViaje) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "No se especifica fecha de viaje al sumarse a un viaje existente",
          path: ["viajeId"],
        });
      }
    }

    if ((data.vehiculoId && !data.conductorId) || (!data.vehiculoId && data.conductorId)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El vehículo y el guía se asignan juntos",
        path: data.vehiculoId ? ["conductorId"] : ["vehiculoId"],
      });
    }
  });

export const confirmarSolicitudSchema = z.object({
  montoSaldo: z.coerce
    .number()
    .positive("El monto del saldo debe ser positivo")
    .refine(tieneDosDecimales, "El monto del saldo admite hasta dos decimales"),
  fechaPago: z.coerce.date().refine((f) => f <= new Date(), {
    message: "La fecha de pago no puede ser futura",
  }),
});

export const cancelarSolicitudSchema = z.object({
  motivoCancelacion: z.enum([
    "DESISTIO",
    "PRECIO",
    "SIN_RESPUESTA",
    "FECHA_VENCIDA",
    "NO_SE_PRESENTO",
    "OTRO",
  ]),
});

export const listSolicitudesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
  estado: z.preprocess(
    emptyToUndefined,
    z.enum(["PENDIENTE", "COTIZADA", "SENIADA", "CONFIRMADA", "CANCELADA"]).optional(),
  ),
  servicioId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  origen: z.preprocess(
    emptyToUndefined,
    z.enum(["WEB", "WHATSAPP", "TELEFONO", "PRESENCIAL"]).optional(),
  ),
  fechaDesde: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  fechaHasta: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  ordenFecha: z.enum(["asc", "desc"]).default("desc"),
});

export type CrearSolicitudPublicaInput = z.infer<typeof crearSolicitudPublicaSchema>;
export type CrearSolicitudManualInput = z.infer<typeof crearSolicitudManualSchema>;
export type ActualizarSolicitudInput = z.infer<typeof actualizarSolicitudSchema>;
export type CotizarSolicitudInput = z.infer<typeof cotizarSolicitudSchema>;
export type CancelarSolicitudInput = z.infer<typeof cancelarSolicitudSchema>;
export type SenarSolicitudInput = z.infer<typeof senarSolicitudSchema>;
export type ConfirmarSolicitudInput = z.infer<typeof confirmarSolicitudSchema>;
export type ListSolicitudesQuery = z.infer<typeof listSolicitudesQuerySchema>;
