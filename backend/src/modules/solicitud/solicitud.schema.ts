import { z } from "zod";
import {
  camposSolicitudReserva,
  crearSolicitudReservaSchema,
  hoyLocal,
  indicesDocumentoRepetido,
  MENSAJE_DNI_VACIO,
  MENSAJE_DOCUMENTO_REPETIDO,
  MENSAJE_FECHA_TRANSFERENCIA_INVALIDA,
  MENSAJE_FECHA_TRANSFERENCIA_VACIA,
  normalizarDni,
  normalizarSolicitudReserva,
  SolicitudReservaValidada,
  validarDni,
  validarFechaTransferencia,
  validarSolicitudReserva,
  z as zShared,
} from "@gestour/shared";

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
  // Misma regla del DNI argentino que el formulario de reserva (shared/).
  dni: z
    .string({ required_error: MENSAJE_DNI_VACIO })
    .superRefine((dni, ctx) => {
      const error = validarDni(dni);
      if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error.mensaje });
    })
    .transform(normalizarDni),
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

  const repetidos = indicesDocumentoRepetido(
    data.pasajeros.map((p) => ({ documento: p.dni, cuenta: p.viaja || !p.esTitular })),
  );
  for (const indice of repetidos) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: MENSAJE_DOCUMENTO_REPETIDO,
      path: ["pasajeros", indice, "dni"],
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

// La solicitud de reserva (formulario público y carga manual desde el panel)
// se valida con el esquema compartido con el frontend. Se arma por request
// porque la regla de la provincia de residencia necesita saber cuál es el id
// de Argentina.
function aNuevaSolicitud(datos: SolicitudReservaValidada) {
  return {
    ...datos,
    fechaTentativa: new Date(datos.fechaTentativa),
    pasajeros: datos.pasajeros.map((p) => ({
      ...p,
      fechaNacimiento: new Date(p.fechaNacimiento),
      telefono: p.telefono ?? undefined,
      email: p.email ?? undefined,
    })),
  };
}

export function crearSolicitudPublicaSchema(argentinaId: string | null) {
  return crearSolicitudReservaSchema({ argentinaId }).transform(aNuevaSolicitud);
}

// El origen web lo fija el backend; acá el administrativo elige por cuál
// canal llegó el cliente, y WEB queda afuera del enum a propósito.
const ORIGENES_MANUALES = ["WHATSAPP", "TELEFONO", "PRESENCIAL"] as const;

export function crearSolicitudManualSchema(argentinaId: string | null) {
  const opciones = { argentinaId };
  return camposSolicitudReserva
    .extend({ origen: zShared.enum(ORIGENES_MANUALES) })
    .superRefine((datos, ctx) => validarSolicitudReserva(datos, ctx, opciones))
    .transform((datos) => ({
      ...aNuevaSolicitud(normalizarSolicitudReserva(datos)),
      origen: datos.origen,
    }));
}

export const actualizarSolicitudSchema = camposComunesSolicitud.superRefine(
  validarPasajerosYCantidad,
);

export const cotizarSolicitudSchema = z.object({
  montoCotizado: z.coerce
    .number()
    .positive("El monto cotizado debe ser positivo")
    .refine(tieneDosDecimales, "El monto cotizado admite hasta dos decimales"),
  modalidad: z.enum(["PRIVADA", "COMPARTIDA"], {
    errorMap: () => ({ message: "Seleccioná una modalidad" }),
  }),
});

// Fecha de una transferencia como día calendario YYYY-MM-DD. "Futura" se
// mide contra el día local del servidor, no contra el instante UTC: así
// después de las 21 h de Argentina no se cuela la fecha de mañana. La
// comparación contra la cotización o la seña vive en el servicio, que es
// quien conoce esas fechas.
const fechaTransferenciaSchema = z.preprocess(
  emptyToUndefined,
  z
    .string({
      required_error: MENSAJE_FECHA_TRANSFERENCIA_VACIA,
      invalid_type_error: MENSAJE_FECHA_TRANSFERENCIA_INVALIDA,
    })
    .superRefine((fecha, ctx) => {
      const mensaje = validarFechaTransferencia(fecha, {
        hoy: hoyLocal(),
        minima: null,
        mensajeMinima: "",
      });
      if (mensaje) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: mensaje });
      }
    })
    .transform((fecha) => new Date(`${fecha}T00:00:00.000Z`)),
);

// Lo que se elige del viaje al registrar el primer pago (seña o pago total):
// el viaje nace en ese momento.
const camposViaje = {
  viajeId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  vehiculoId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  conductorId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
  fechaViaje: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
};

interface CamposViaje {
  viajeId?: string;
  vehiculoId?: string;
  conductorId?: string;
  fechaViaje?: Date;
}

function validarCamposViaje(data: CamposViaje, ctx: z.RefinementCtx): void {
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
}

export const senarSolicitudSchema = z
  .object({
    montoSenia: z.coerce
      .number()
      .positive("El monto de la seña debe ser positivo")
      .refine(tieneDosDecimales, "El monto de la seña admite hasta dos decimales"),
    fechaPago: z.coerce.date().refine((f) => f <= new Date(), {
      message: "La fecha de pago no puede ser futura",
    }),
    ...camposViaje,
  })
  .superRefine(validarCamposViaje);

export const pagoTotalSolicitudSchema = z
  .object({
    monto: z.coerce
      .number({ invalid_type_error: "Ingresá el monto del pago" })
      .positive("El monto del pago debe ser positivo")
      .refine(tieneDosDecimales, "El monto del pago admite hasta dos decimales"),
    fechaPago: fechaTransferenciaSchema,
    ...camposViaje,
  })
  .superRefine(validarCamposViaje);

export const confirmarSolicitudSchema = z.object({
  montoSaldo: z.coerce
    .number({ invalid_type_error: "Ingresá el monto del saldo" })
    .positive("El monto del saldo debe ser positivo")
    .refine(tieneDosDecimales, "El monto del saldo admite hasta dos decimales"),
  fechaPago: fechaTransferenciaSchema,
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

export type CrearSolicitudPublicaInput = zShared.output<
  ReturnType<typeof crearSolicitudPublicaSchema>
>;
export type CrearSolicitudManualInput = zShared.output<
  ReturnType<typeof crearSolicitudManualSchema>
>;
export type ActualizarSolicitudInput = z.infer<typeof actualizarSolicitudSchema>;
export type CotizarSolicitudInput = z.infer<typeof cotizarSolicitudSchema>;
export type CancelarSolicitudInput = z.infer<typeof cancelarSolicitudSchema>;
export type SenarSolicitudInput = z.infer<typeof senarSolicitudSchema>;
export type PagoTotalSolicitudInput = z.infer<typeof pagoTotalSolicitudSchema>;
export type ConfirmarSolicitudInput = z.infer<typeof confirmarSolicitudSchema>;
export type ListSolicitudesQuery = z.infer<typeof listSolicitudesQuerySchema>;
