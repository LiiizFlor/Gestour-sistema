import { z } from "zod";
import { isValidPhoneNumber, parsePhoneNumberWithError, validatePhoneNumberLength } from "libphonenumber-js";
import { esFechaValida, hoyLocal, sumarDias, sumarMeses } from "./fechas";

// Reglas de validación del formulario "Solicitar reserva". Un mismo archivo
// alimenta las dos puntas: el frontend usa los validadores por campo para
// mostrar errores mientras se escribe, y el backend vuelve a validar todo con
// el esquema Zod que se arma a partir de esos mismos validadores.

export const MAX_PASAJEROS = 20;
export const NOMBRE_MAX = 50;
export const DOCUMENTO_MAX = 20;
export const EMAIL_MAX = 254;
export const FECHA_NACIMIENTO_MINIMA = "1910-01-01";
export const EDAD_MINIMA_TITULAR = 18;
export const MESES_MAXIMOS_RESERVA = 12;

export const MODALIDADES = ["PRIVADA", "COMPARTIDA"] as const;
export type Modalidad = (typeof MODALIDADES)[number];

/**
 * `inmediato`: error de carácter inválido, se muestra mientras se escribe.
 * Si es false, es un dato incompleto: se muestra recién al salir del campo
 * por primera vez y desde ahí se actualiza en tiempo real.
 */
export interface ErrorCampo {
  mensaje: string;
  inmediato: boolean;
}

function inmediato(mensaje: string): ErrorCampo {
  return { mensaje, inmediato: true };
}

function alSalir(mensaje: string): ErrorCampo {
  return { mensaje, inmediato: false };
}

/** Trim y colapso de espacios múltiples en uno. */
export function normalizarTexto(valor: string): string {
  // NFC: una "é" escrita como "e" + tilde combinable cuenta como una letra.
  return valor.normalize("NFC").trim().replace(/\s+/g, " ");
}

// ── Nombre y apellido ──────────────────────────────────────────────────────

const NOMBRE_FORMATO = /^\p{L}+(?:[ '\-]\p{L}+)*$/u;
const NOMBRE_CARACTERES_PERMITIDOS = /^[\p{L} '\-]*$/u;

export type CampoNombre = "nombre" | "apellido";

export function validarNombre(valor: string, campo: CampoNombre): ErrorCampo | null {
  const texto = normalizarTexto(valor);

  if (texto === "") return alSalir(`Ingresá tu ${campo}`);
  if (/\p{N}/u.test(texto)) return inmediato(`El ${campo} no puede contener números`);
  if (!NOMBRE_CARACTERES_PERMITIDOS.test(texto)) {
    return inmediato(`El ${campo} solo puede contener letras`);
  }
  if (!NOMBRE_FORMATO.test(texto)) return alSalir(`Revisá el formato del ${campo}`);

  const letras = texto.match(/\p{L}/gu)?.length ?? 0;
  if (letras < 2) return alSalir(`El ${campo} debe tener al menos 2 letras`);
  if (texto.length > NOMBRE_MAX) {
    return alSalir(`El ${campo} no puede superar los ${NOMBRE_MAX} caracteres`);
  }

  return null;
}

// ── Documento ──────────────────────────────────────────────────────────────

/**
 * `esArgentino`: true si la nacionalidad elegida es Argentina, false si es
 * cualquier otra (incluido "Otro"), null si todavía no se eligió.
 */
export function validarDocumento(valor: string, esArgentino: boolean | null): ErrorCampo | null {
  const texto = valor.trim();

  if (texto === "") return alSalir("Ingresá tu documento");

  if (esArgentino === null) {
    // Sin nacionalidad todavía no se sabe qué regla aplica: solo se marcan
    // los caracteres que ninguna de las dos reglas acepta.
    if (!/^[A-Za-z0-9.]+$/.test(texto)) {
      return inmediato("El documento solo puede contener letras y números");
    }
    return null;
  }

  if (esArgentino) {
    const digitos = texto.replace(/\./g, "");
    if (!/^\d*$/.test(digitos)) return inmediato("El DNI solo puede contener números");
    if (digitos.length < 7 || digitos.length > 8) return alSalir("El DNI debe tener 7 u 8 números");
    if (/^0+$/.test(digitos)) return alSalir("Ingresá un DNI válido");
    return null;
  }

  if (!/^[A-Za-z0-9]+$/.test(texto)) {
    return inmediato("El documento solo puede contener letras y números");
  }
  if (texto.length < 5 || texto.length > DOCUMENTO_MAX) {
    return alSalir(`El documento debe tener entre 5 y ${DOCUMENTO_MAX} caracteres`);
  }
  return null;
}

/** Forma en la que se guarda el documento: DNI sin puntos, extranjero en mayúsculas. */
export function normalizarDocumento(valor: string, esArgentino: boolean): string {
  const texto = valor.trim();
  return esArgentino ? texto.replace(/\./g, "") : texto.toUpperCase();
}

// ── Fechas ─────────────────────────────────────────────────────────────────

/**
 * `incompleta`: el navegador tiene una fecha a medio escribir (en un
 * `<input type="date">` el valor llega vacío pero `validity.badInput` es true).
 */
export function validarFechaNacimiento(
  valor: string,
  opciones: { esTitular: boolean; incompleta?: boolean; hoy?: string },
): ErrorCampo | null {
  const hoy = opciones.hoy ?? hoyLocal();

  if (opciones.incompleta) return alSalir("Completá la fecha de nacimiento");
  if (valor === "") return alSalir("Ingresá tu fecha de nacimiento");
  if (!esFechaValida(valor)) return alSalir("Completá la fecha de nacimiento");
  if (valor > hoy) return alSalir("La fecha de nacimiento no puede ser futura");
  if (valor < FECHA_NACIMIENTO_MINIMA) return alSalir("Ingresá una fecha de nacimiento válida");

  if (opciones.esTitular) {
    const cumpleMayoria = sumarMeses(valor, EDAD_MINIMA_TITULAR * 12);
    // Nacido el 29/02: sumarMeses lo ajusta al 28/02, y ese día ya cuenta.
    if (cumpleMayoria > hoy) return alSalir("El titular debe ser mayor de 18 años");
  }

  return null;
}

export function validarFechaTentativa(
  valor: string,
  opciones: { incompleta?: boolean; hoy?: string } = {},
): ErrorCampo | null {
  const hoy = opciones.hoy ?? hoyLocal();

  if (opciones.incompleta || valor === "" || !esFechaValida(valor)) {
    return alSalir("Elegí una fecha para el viaje");
  }
  if (valor === hoy) return alSalir("Elegí una fecha a partir de mañana");
  if (valor < hoy) return alSalir("La fecha no puede ser pasada");
  if (valor > sumarMeses(hoy, MESES_MAXIMOS_RESERVA)) {
    return alSalir("Solo se puede reservar hasta 12 meses adelante");
  }
  return null;
}

/** Límites para el atributo min/max del `<input type="date">` de la fecha tentativa. */
export function rangoFechaTentativa(hoy: string = hoyLocal()): { min: string; max: string } {
  return { min: sumarDias(hoy, 1), max: sumarMeses(hoy, MESES_MAXIMOS_RESERVA) };
}

// ── Cantidad de pasajeros ──────────────────────────────────────────────────

export function validarCantidadPasajeros(valor: string | number): ErrorCampo | null {
  const texto = String(valor).trim();

  if (texto === "") return alSalir("Ingresá la cantidad de pasajeros");

  const numero = Number(texto.replace(",", "."));
  if (!Number.isFinite(numero)) return alSalir("Ingresá un número entero");
  if (numero <= 0) return alSalir("Tiene que viajar al menos 1 pasajero");
  if (!Number.isInteger(numero)) return alSalir("Ingresá un número entero");
  if (numero > MAX_PASAJEROS) return alSalir(`El máximo es de ${MAX_PASAJEROS} pasajeros`);
  return null;
}

/**
 * Teclas que el campo numérico de pasajeros no deja escribir. `type="number"`
 * acepta `e`, `+`, `-` y separadores decimales por defecto.
 */
export function esTeclaBloqueadaEnCantidad(tecla: string): boolean {
  return tecla.length === 1 && !/^\d$/.test(tecla);
}

// ── Modalidad ──────────────────────────────────────────────────────────────

export function validarModalidad(valor: string): ErrorCampo | null {
  return (MODALIDADES as readonly string[]).includes(valor)
    ? null
    : alSalir("Elegí la modalidad del viaje");
}

// ── Teléfono ───────────────────────────────────────────────────────────────

const PAIS_TELEFONO_POR_DEFECTO = "AR";

export function validarTelefono(valor: string): ErrorCampo | null {
  const texto = valor.trim();

  if (texto === "") return alSalir("Ingresá un teléfono para que la agencia te contacte por WhatsApp");
  if (/[^\d\s\-+]/.test(texto)) return inmediato("El teléfono solo puede contener números");
  if (texto.lastIndexOf("+") > 0) return inmediato("Ingresá un teléfono válido");
  if (validatePhoneNumberLength(texto, PAIS_TELEFONO_POR_DEFECTO) === "TOO_SHORT") {
    return alSalir("El teléfono es demasiado corto");
  }
  if (!isValidPhoneNumber(texto, PAIS_TELEFONO_POR_DEFECTO)) {
    return alSalir("Ingresá un teléfono válido");
  }
  return null;
}

/** Teléfono en formato E.164 (ej.: +5493884123456). Requiere un teléfono válido. */
export function normalizarTelefono(valor: string): string {
  return parsePhoneNumberWithError(valor.trim(), PAIS_TELEFONO_POR_DEFECTO).number;
}

// ── Email ──────────────────────────────────────────────────────────────────

const EMAIL_FORMATO = /^[A-Za-z0-9._%+\-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9\-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export function validarEmail(valor: string): ErrorCampo | null {
  const texto = valor.trim();

  if (texto === "") return alSalir("Ingresá tu email");
  if (/\s/.test(texto)) return inmediato("El email no puede tener espacios");
  if (!texto.includes("@")) return alSalir("El email debe incluir @");
  if (texto.length > EMAIL_MAX || !EMAIL_FORMATO.test(texto) || /\.\./.test(texto)) {
    return alSalir("Ingresá un email válido");
  }
  return null;
}

export function normalizarEmail(valor: string): string {
  return valor.trim().toLowerCase();
}

// ── Países ─────────────────────────────────────────────────────────────────

export function validarNacionalidad(paisId: string): ErrorCampo | null {
  return paisId ? null : alSalir("Seleccioná tu nacionalidad");
}

export function validarPaisResidencia(paisId: string): ErrorCampo | null {
  return paisId ? null : alSalir("Seleccioná tu país de residencia");
}

/**
 * La provincia no está en la especificación del formulario: se mantiene la
 * regla que ya aplicaba el backend (obligatoria cuando se reside en Argentina).
 */
export function validarProvinciaResidencia(
  provinciaId: string,
  resideEnArgentina: boolean,
): ErrorCampo | null {
  return resideEnArgentina && !provinciaId
    ? alSalir("Seleccioná tu provincia de residencia")
    : null;
}

// ── Reglas entre campos ────────────────────────────────────────────────────

export const MENSAJE_TITULAR_SIN_ACOMPANANTES =
  "Si el titular no viaja, agregá al menos un acompañante";
export const MENSAJE_DOCUMENTO_REPETIDO = "Este documento ya está cargado en otro pasajero";

export function maximoAcompanantes(titularViaja: boolean): number {
  return MAX_PASAJEROS - (titularViaja ? 1 : 0);
}

/**
 * Índices de pasajeros cuyo documento repite el de un pasajero anterior de la
 * misma reserva. El titular cuenta solo si viaja. Se comparan los documentos
 * ya normalizados (sin puntos, en mayúsculas).
 */
export function indicesDocumentoRepetido(
  pasajeros: { documento: string; cuenta: boolean }[],
): number[] {
  const vistos = new Set<string>();
  const repetidos: number[] = [];

  pasajeros.forEach((pasajero, indice) => {
    if (!pasajero.cuenta || pasajero.documento === "") return;
    const clave = pasajero.documento.replace(/\./g, "").toUpperCase();
    if (vistos.has(clave)) {
      repetidos.push(indice);
    } else {
      vistos.add(clave);
    }
  });

  return repetidos;
}

// ── Esquema Zod ────────────────────────────────────────────────────────────

const textoRequerido = z.string({ required_error: "Campo obligatorio" });

const opcional = z.preprocess(
  (valor) => (valor === null || valor === undefined ? "" : valor),
  z.string(),
);

const pasajeroReservaSchema = z.object({
  nombre: textoRequerido,
  apellido: textoRequerido,
  dni: textoRequerido,
  fechaNacimiento: textoRequerido,
  telefono: opcional,
  email: opcional,
  esTitular: z.boolean().default(false),
  viaja: z.boolean().default(true),
  nacionalidadPaisId: textoRequerido,
  residenciaPaisId: textoRequerido,
  residenciaProvinciaId: opcional,
});

export const camposSolicitudReserva = z.object({
  servicioId: z.string().uuid("El servicio es inválido"),
  fechaTentativa: textoRequerido,
  cantidadPasajeros: z.union([z.string(), z.number()]),
  modalidad: opcional,
  pasajeros: z.array(pasajeroReservaSchema).min(1, "Debe haber al menos un pasajero"),
});

export type SolicitudReservaEntrada = z.input<typeof camposSolicitudReserva>;
type SolicitudReservaCruda = z.output<typeof camposSolicitudReserva>;

export interface OpcionesReserva {
  /** id del país "Argentina" en la tabla de países (decide la regla del DNI). */
  argentinaId: string | null;
  /** Fecha de hoy "YYYY-MM-DD"; por defecto, la del reloj local. Para tests. */
  hoy?: string;
}

/** Valida todas las reglas de la reserva y agrega un issue por cada campo con error. */
export function validarSolicitudReserva(
  datos: SolicitudReservaCruda,
  ctx: z.RefinementCtx,
  opciones: OpcionesReserva,
): void {
  const hoy = opciones.hoy ?? hoyLocal();
  const agregar = (path: (string | number)[], error: ErrorCampo | null) => {
    if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error.mensaje, path });
  };

  agregar(["fechaTentativa"], validarFechaTentativa(datos.fechaTentativa, { hoy }));
  agregar(["cantidadPasajeros"], validarCantidadPasajeros(datos.cantidadPasajeros));
  agregar(["modalidad"], validarModalidad(datos.modalidad));

  const titulares = datos.pasajeros.filter((p) => p.esTitular);
  if (titulares.length !== 1 || !datos.pasajeros[0]?.esTitular) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Debe haber exactamente un pasajero titular y tiene que ser el primero",
      path: ["pasajeros"],
    });
  }

  datos.pasajeros.forEach((p, i) => {
    const esArgentino = p.nacionalidadPaisId ? p.nacionalidadPaisId === opciones.argentinaId : null;

    agregar(["pasajeros", i, "nombre"], validarNombre(p.nombre, "nombre"));
    agregar(["pasajeros", i, "apellido"], validarNombre(p.apellido, "apellido"));
    agregar(["pasajeros", i, "dni"], validarDocumento(p.dni, esArgentino));
    agregar(
      ["pasajeros", i, "fechaNacimiento"],
      validarFechaNacimiento(p.fechaNacimiento, { esTitular: p.esTitular, hoy }),
    );
    agregar(["pasajeros", i, "nacionalidadPaisId"], validarNacionalidad(p.nacionalidadPaisId));
    agregar(["pasajeros", i, "residenciaPaisId"], validarPaisResidencia(p.residenciaPaisId));

    if (p.esTitular) {
      agregar(["pasajeros", i, "telefono"], validarTelefono(p.telefono));
      agregar(["pasajeros", i, "email"], validarEmail(p.email));
    }
  });

  const titular = datos.pasajeros[0];
  const acompanantes = datos.pasajeros.length - 1;
  if (titular?.esTitular) {
    if (!titular.viaja && acompanantes === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: MENSAJE_TITULAR_SIN_ACOMPANANTES,
        path: ["pasajeros", 0, "viaja"],
      });
    }
    const maximo = maximoAcompanantes(titular.viaja);
    if (acompanantes > maximo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Podés cargar hasta ${maximo} acompañantes`,
        path: ["pasajeros"],
      });
    }
  }

  const viajan = datos.pasajeros.filter((p) => p.viaja).length;
  const cantidad = Number(String(datos.cantidadPasajeros).trim());
  if (validarCantidadPasajeros(datos.cantidadPasajeros) === null && viajan !== cantidad) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Cargaste ${viajan} pasajero${viajan === 1 ? "" : "s"}, pero declaraste ${cantidad}. Ajustá la cantidad o los pasajeros para que coincidan.`,
      path: ["cantidadPasajeros"],
    });
  }

  const repetidos = indicesDocumentoRepetido(
    datos.pasajeros.map((p) => ({ documento: p.dni.trim(), cuenta: p.viaja || !p.esTitular })),
  );
  for (const indice of repetidos) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: MENSAJE_DOCUMENTO_REPETIDO,
      path: ["pasajeros", indice, "dni"],
    });
  }
}

/** Datos ya validados, con los textos normalizados tal como se guardan. */
export function normalizarSolicitudReserva(datos: SolicitudReservaCruda, opciones: OpcionesReserva) {
  return {
    servicioId: datos.servicioId,
    fechaTentativa: datos.fechaTentativa,
    cantidadPasajeros: Number(String(datos.cantidadPasajeros).trim()),
    modalidad: datos.modalidad as Modalidad,
    pasajeros: datos.pasajeros.map((p) => ({
      nombre: normalizarTexto(p.nombre),
      apellido: normalizarTexto(p.apellido),
      dni: normalizarDocumento(p.dni, p.nacionalidadPaisId === opciones.argentinaId),
      fechaNacimiento: p.fechaNacimiento,
      telefono: p.esTitular ? normalizarTelefono(p.telefono) : null,
      email: p.esTitular ? normalizarEmail(p.email) : null,
      esTitular: p.esTitular,
      viaja: p.viaja,
      nacionalidadPaisId: p.nacionalidadPaisId,
      residenciaPaisId: p.residenciaPaisId,
      residenciaProvinciaId: p.residenciaProvinciaId || null,
    })),
  };
}

export type SolicitudReservaValidada = ReturnType<typeof normalizarSolicitudReserva>;

/** Esquema completo de la solicitud de reserva: valida y devuelve los datos normalizados. */
export function crearSolicitudReservaSchema(opciones: OpcionesReserva) {
  return camposSolicitudReserva
    .superRefine((datos, ctx) => validarSolicitudReserva(datos, ctx, opciones))
    .transform((datos) => normalizarSolicitudReserva(datos, opciones));
}

/** Convierte los issues de Zod al formato `{ "pasajeros.0.nombre": "mensaje" }` (el primero por campo). */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const issue of error.issues) {
    const clave = issue.path.length > 0 ? issue.path.join(".") : "_general";
    if (!(clave in errores)) errores[clave] = issue.message;
  }
  return errores;
}
