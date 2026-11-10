import { useCallback, useMemo, useState } from "react";
import {
  crearSolicitudReservaSchema,
  ErrorCampo,
  indicesDocumentoRepetido,
  maximoAcompanantes,
  MENSAJE_DOCUMENTO_REPETIDO,
  MENSAJE_TITULAR_SIN_ACOMPANANTES,
  validarCantidadPasajeros,
  validarDocumento,
  validarEmail,
  validarFechaNacimiento,
  validarFechaTentativa,
  validarModalidad,
  validarNacionalidad,
  validarNombre,
  validarPaisResidencia,
  validarProvinciaResidencia,
  validarTelefono,
} from "@gestour/shared";
import type { ErroresPasajero, PasajeroFormState } from "../pages/publico/PasajeroCampos";
import type { ModalidadSolicitud, PasajeroSolicitudInput } from "../types/solicitud";

export interface FormularioReserva {
  servicioId: string;
  fechaTentativa: string;
  fechaTentativaIncompleta: boolean;
  cantidadPasajeros: string;
  modalidad: ModalidadSolicitud | "";
  titular: PasajeroFormState;
  acompanantes: PasajeroFormState[];
}

export interface PayloadReserva {
  servicioId: string;
  fechaTentativa: string;
  cantidadPasajeros: number;
  modalidad: ModalidadSolicitud | "";
  pasajeros: PasajeroSolicitudInput[];
}

type CampoPasajero = keyof ErroresPasajero;

interface ErrorServidor {
  mensaje: string;
  // El error del backend se muestra mientras el campo conserve el valor con
  // el que se envió; apenas el usuario lo cambia, manda la validación local.
  valor: unknown;
}

function aPasajeroInput(p: PasajeroFormState): PasajeroSolicitudInput {
  return {
    nombre: p.nombre,
    apellido: p.apellido,
    dni: p.dni,
    fechaNacimiento: p.fechaNacimiento,
    telefono: p.esTitular ? p.telefono : undefined,
    email: p.esTitular ? p.email : undefined,
    esTitular: p.esTitular,
    viaja: p.viaja,
    nacionalidadPaisId: p.nacionalidadPaisId,
    residenciaPaisId: p.residenciaPaisId,
    residenciaProvinciaId: p.residenciaProvinciaId || null,
  };
}

export function armarPayloadReserva(form: FormularioReserva): PayloadReserva {
  return {
    servicioId: form.servicioId,
    fechaTentativa: form.fechaTentativa,
    cantidadPasajeros: Number(form.cantidadPasajeros) || 0,
    modalidad: form.modalidad,
    pasajeros: [form.titular, ...form.acompanantes].map(aPasajeroInput),
  };
}

function erroresDePasajero(
  p: PasajeroFormState,
  argentinaId: string | null,
): Partial<Record<CampoPasajero, ErrorCampo>> {
  const esArgentino = p.nacionalidadPaisId ? p.nacionalidadPaisId === argentinaId : null;
  const errores: Partial<Record<CampoPasajero, ErrorCampo | null>> = {
    nombre: validarNombre(p.nombre, "nombre"),
    apellido: validarNombre(p.apellido, "apellido"),
    dni: validarDocumento(p.dni, esArgentino),
    fechaNacimiento: validarFechaNacimiento(p.fechaNacimiento, {
      esTitular: p.esTitular,
      incompleta: p.fechaNacimientoIncompleta,
    }),
    nacionalidadPaisId: validarNacionalidad(p.nacionalidadPaisId),
    residenciaPaisId: validarPaisResidencia(p.residenciaPaisId),
    residenciaProvinciaId: validarProvinciaResidencia(
      p.residenciaProvinciaId,
      !!p.residenciaPaisId && p.residenciaPaisId === argentinaId,
    ),
  };
  if (p.esTitular) {
    errores.telefono = validarTelefono(p.telefono);
    errores.email = validarEmail(p.email);
  }

  const resultado: Partial<Record<CampoPasajero, ErrorCampo>> = {};
  for (const [campo, error] of Object.entries(errores)) {
    if (error) resultado[campo as CampoPasajero] = error;
  }
  return resultado;
}

/** "pasajeros.0.nombre" (ruta del backend) → "titular.nombre"; "pasajeros.2.dni" → "acompanantes.1.dni". */
function claveDesdeRutaApi(ruta: string): string {
  const partes = ruta.split(".");
  if (partes[0] !== "pasajeros" || partes.length < 3 || Number.isNaN(Number(partes[1]))) {
    return ruta;
  }
  const indice = Number(partes[1]);
  const campo = partes.slice(2).join(".");
  return indice === 0 ? `titular.${campo}` : `acompanantes.${indice - 1}.${campo}`;
}

function valorDeClave(form: FormularioReserva, clave: string): unknown {
  const partes = clave.split(".");
  if (partes[0] === "titular") return form.titular[partes[1] as keyof PasajeroFormState];
  if (partes[0] === "acompanantes") {
    return form.acompanantes[Number(partes[1])]?.[partes[2] as keyof PasajeroFormState];
  }
  return form[partes[0] as keyof FormularioReserva];
}

/**
 * Validación en tiempo real del formulario de reserva con las reglas de
 * @gestour/shared. Los errores de carácter inválido se muestran al instante;
 * los de dato incompleto, recién cuando el campo se tocó (se salió de él).
 */
export function useValidacionReserva(form: FormularioReserva, argentinaId: string | null) {
  const [tocados, setTocados] = useState<Set<string>>(() => new Set());
  const [erroresServidor, setErroresServidor] = useState<Record<string, ErrorServidor>>({});

  const schema = useMemo(() => crearSolicitudReservaSchema({ argentinaId }), [argentinaId]);

  const errores = useMemo(() => {
    const mapa: Record<string, ErrorCampo> = {};
    const agregar = (clave: string, error: ErrorCampo | null) => {
      if (error) mapa[clave] = error;
    };

    agregar(
      "fechaTentativa",
      validarFechaTentativa(form.fechaTentativa, { incompleta: form.fechaTentativaIncompleta }),
    );
    agregar("cantidadPasajeros", validarCantidadPasajeros(form.cantidadPasajeros));
    agregar("modalidad", validarModalidad(form.modalidad));

    const pasajeros = [form.titular, ...form.acompanantes];
    const prefijos = ["titular", ...form.acompanantes.map((_, i) => `acompanantes.${i}`)];

    pasajeros.forEach((p, i) => {
      for (const [campo, error] of Object.entries(erroresDePasajero(p, argentinaId))) {
        agregar(`${prefijos[i]}.${campo}`, error);
      }
    });

    for (const indice of indicesDocumentoRepetido(
      pasajeros.map((p) => ({ documento: p.dni.trim(), cuenta: p.viaja || !p.esTitular })),
    )) {
      const clave = `${prefijos[indice]}.dni`;
      if (!mapa[clave]) mapa[clave] = { mensaje: MENSAJE_DOCUMENTO_REPETIDO, inmediato: false };
    }

    if (!form.titular.viaja && form.acompanantes.length === 0) {
      mapa["titular.viaja"] = { mensaje: MENSAJE_TITULAR_SIN_ACOMPANANTES, inmediato: true };
    }

    const maximo = maximoAcompanantes(form.titular.viaja);
    if (form.acompanantes.length > maximo) {
      mapa.acompanantes = {
        mensaje: `Podés cargar hasta ${maximo} acompañantes. Quitá ${form.acompanantes.length - maximo} para continuar.`,
        inmediato: true,
      };
    }

    return mapa;
  }, [form, argentinaId]);

  const payload = useMemo(() => armarPayloadReserva(form), [form]);
  const esValido = useMemo(() => schema.safeParse(payload).success, [schema, payload]);

  const errorDe = useCallback(
    (clave: string): string | undefined => {
      const servidor = erroresServidor[clave];
      if (servidor && Object.is(servidor.valor, valorDeClave(form, clave))) {
        return servidor.mensaje;
      }
      const local = errores[clave];
      if (!local) return undefined;
      return local.inmediato || tocados.has(clave) ? local.mensaje : undefined;
    },
    [errores, erroresServidor, tocados, form],
  );

  const tocar = useCallback((clave: string) => {
    setTocados((prev) => (prev.has(clave) ? prev : new Set(prev).add(clave)));
  }, []);

  const erroresPasajero = useCallback(
    (prefijo: string): ErroresPasajero => {
      const campos: CampoPasajero[] = [
        "nombre",
        "apellido",
        "dni",
        "fechaNacimiento",
        "telefono",
        "email",
        "nacionalidadPaisId",
        "residenciaPaisId",
        "residenciaProvinciaId",
        "_general",
      ];
      const resultado: ErroresPasajero = {};
      for (const campo of campos) {
        const mensaje = errorDe(`${prefijo}.${campo}`);
        if (mensaje) resultado[campo] = mensaje;
      }
      return resultado;
    },
    [errorDe],
  );

  /**
   * Guarda los errores por campo que devolvió el backend. Devuelve los que no
   * corresponden a ningún campo del formulario, para mostrarlos arriba.
   */
  const aplicarErroresServidor = useCallback(
    (fields: Record<string, string>): string[] => {
      const nuevos: Record<string, ErrorServidor> = {};
      const sinCampo: string[] = [];
      for (const [ruta, mensaje] of Object.entries(fields)) {
        const clave = claveDesdeRutaApi(ruta);
        const valor = valorDeClave(form, clave);
        if (valor === undefined) {
          sinCampo.push(mensaje);
        } else {
          nuevos[clave] = { mensaje, valor };
        }
      }
      setErroresServidor(nuevos);
      setTocados((prev) => new Set([...prev, ...Object.keys(nuevos)]));
      return sinCampo;
    },
    [form],
  );

  return {
    errorDe,
    erroresPasajero,
    tocar,
    esValido,
    payload,
    aplicarErroresServidor,
    maximoAcompanantes: maximoAcompanantes(form.titular.viaja),
  };
}
