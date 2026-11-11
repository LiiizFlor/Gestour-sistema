import { FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Loader2, Users } from "lucide-react";
import * as solicitudesApi from "../../../api/solicitudes";
import { listPaisesPublicos, listProvinciasPublicas } from "../../../api/paisesPublicos";
import { ApiError } from "../../../api/client";
import { Pais, Provincia } from "../../../types/pais";
import { PasajeroDetalle, PasajeroSolicitudInput, SolicitudDetalle } from "../../../types/solicitud";
import { useToast } from "../../../hooks/useToast";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { FormField, inputClassName } from "../servicio/FormField";
import {
  ErroresPasajero,
  PasajeroCampos,
  PasajeroFormState,
} from "../../publico/PasajeroCampos";
import { AcompanantesEditor } from "../../publico/AcompanantesEditor";
import { indicesDocumentoRepetido, MENSAJE_DOCUMENTO_REPETIDO, validarDni } from "@gestour/shared";

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function aPasajeroFormState(p: PasajeroDetalle): PasajeroFormState {
  return {
    nombre: p.nombre,
    apellido: p.apellido,
    dni: p.dni,
    fechaNacimiento: p.fechaNacimiento.slice(0, 10),
    telefono: p.telefono ?? "",
    email: p.email ?? "",
    nacionalidadPaisId: p.nacionalidadPaisId,
    residenciaPaisId: p.residenciaPaisId,
    residenciaProvinciaId: p.residenciaProvinciaId ?? "",
    esTitular: p.esTitular,
    viaja: p.viaja,
  };
}

function aPasajeroInput(p: PasajeroFormState): PasajeroSolicitudInput {
  return {
    nombre: p.nombre,
    apellido: p.apellido,
    dni: p.dni,
    fechaNacimiento: p.fechaNacimiento,
    telefono: p.telefono.trim() || undefined,
    email: p.email.trim() || undefined,
    esTitular: p.esTitular,
    viaja: p.viaja,
    nacionalidadPaisId: p.nacionalidadPaisId,
    residenciaPaisId: p.residenciaPaisId,
    residenciaProvinciaId: p.residenciaProvinciaId || null,
  };
}

const ESTADOS_EDITABLES = ["PENDIENTE", "COTIZADA"];

export function SolicitudEditarPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [solicitud, setSolicitud] = useState<SolicitudDetalle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [paises, setPaises] = useState<Pais[]>([]);
  const [provinciasPorPais, setProvinciasPorPais] = useState<Record<string, Provincia[]>>({});
  const provinciasSolicitadas = useMemo(() => new Set<string>(), []);

  const [fechaTentativa, setFechaTentativa] = useState("");
  const [cantidadPasajeros, setCantidadPasajeros] = useState("1");
  const [titular, setTitular] = useState<PasajeroFormState | null>(null);
  const [acompanantes, setAcompanantes] = useState<PasajeroFormState[]>([]);

  const [erroresCampos, setErroresCampos] = useState<Record<string, string>>({});
  const [erroresTitular, setErroresTitular] = useState<ErroresPasajero>({});
  const [erroresAcompanantes, setErroresAcompanantes] = useState<ErroresPasajero[]>([]);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // DNI en tiempo real, con la regla de shared/. Un error de dato incompleto
  // se muestra al salir del campo; el de carácter inválido, mientras se
  // escribe. Un DNI tal como vino de la base (por ejemplo, un documento
  // alfanumérico cargado antes de la regla nueva) muestra su error de entrada.
  const [dniOriginales, setDniOriginales] = useState<Set<string>>(new Set());
  const [dniTocados, setDniTocados] = useState<Set<number>>(new Set());
  const [intentoGuardar, setIntentoGuardar] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setLoadError(null);

    Promise.all([solicitudesApi.getSolicitud(id), listPaisesPublicos()])
      .then(([{ solicitud: cargada }, { paises: listaPaises }]) => {
        setSolicitud(cargada);
        setPaises(listaPaises);

        if (!ESTADOS_EDITABLES.includes(cargada.estado)) return;

        setFechaTentativa(cargada.fechaTentativa.slice(0, 10));
        setCantidadPasajeros(String(cargada.cantidadPasajeros));

        const pasajerosOrdenados = cargada.pasajeros.map(aPasajeroFormState);
        setDniOriginales(new Set(pasajerosOrdenados.map((p) => p.dni)));
        const indiceTitular = pasajerosOrdenados.findIndex((p) => p.esTitular);
        setTitular(pasajerosOrdenados[indiceTitular] ?? null);
        setAcompanantes(pasajerosOrdenados.filter((_, i) => i !== indiceTitular));
      })
      .catch((err) => {
        setLoadError(err instanceof ApiError ? err.message : "No se pudo cargar la solicitud");
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  useEffect(() => {
    if (solicitud && !ESTADOS_EDITABLES.includes(solicitud.estado)) {
      navigate(`/panel/solicitudes/${solicitud.id}`, { replace: true });
    }
  }, [solicitud, navigate]);

  function asegurarProvincias(paisId: string) {
    if (!paisId || provinciasSolicitadas.has(paisId)) return;
    provinciasSolicitadas.add(paisId);

    listProvinciasPublicas(paisId)
      .then(({ provincias }) => {
        setProvinciasPorPais((prev) => ({ ...prev, [paisId]: provincias }));
      })
      .catch(() => {
        provinciasSolicitadas.delete(paisId);
      });
  }

  const cantidadDeclarada = Number(cantidadPasajeros) || 0;
  const cantidadQueViajan = (titular?.viaja ? 1 : 0) + acompanantes.length;
  const coincideCantidad = cantidadDeclarada > 0 && cantidadQueViajan === cantidadDeclarada;

  // Índice 0 = titular, 1..n = acompañantes, igual que en el payload.
  const erroresDni = useMemo(() => {
    const pasajeros = titular ? [titular, ...acompanantes] : [];
    const repetidos = new Set(
      indicesDocumentoRepetido(
        pasajeros.map((p) => ({ documento: p.dni.trim(), cuenta: p.viaja || !p.esTitular })),
      ),
    );

    let hayErrores = false;
    const mensajes = pasajeros.map((p, indice) => {
      const error = validarDni(p.dni);
      if (error) {
        hayErrores = true;
        const visible =
          error.inmediato ||
          intentoGuardar ||
          dniTocados.has(indice) ||
          (p.dni !== "" && dniOriginales.has(p.dni));
        return visible ? error.mensaje : undefined;
      }
      if (repetidos.has(indice)) {
        hayErrores = true;
        return MENSAJE_DOCUMENTO_REPETIDO;
      }
      return undefined;
    });

    return { mensajes, hayErrores };
  }, [titular, acompanantes, intentoGuardar, dniTocados, dniOriginales]);

  function tocarDni(indice: number) {
    setDniTocados((prev) => (prev.has(indice) ? prev : new Set(prev).add(indice)));
  }

  function limpiarErrores() {
    setErroresCampos({});
    setErroresTitular({});
    setErroresAcompanantes([]);
    setErrorGeneral(null);
  }

  function aplicarErrorBackend(field: string | undefined, message: string) {
    if (!field) {
      setErrorGeneral(message);
      return;
    }

    const partes = field.split(".");

    if (partes[0] === "pasajeros" && partes.length >= 2 && !Number.isNaN(Number(partes[1]))) {
      const indice = Number(partes[1]);
      const subcampo = (partes[2] ?? "_general") as keyof ErroresPasajero;

      if (indice === 0) {
        setErroresTitular((prev) => ({ ...prev, [subcampo]: message }));
      } else {
        setErroresAcompanantes((prev) => {
          const copia = [...prev];
          copia[indice - 1] = { ...(copia[indice - 1] ?? {}), [subcampo]: message };
          return copia;
        });
      }
      return;
    }

    if (partes[0] === "pasajeros") {
      setErrorGeneral(message);
      return;
    }

    setErroresCampos((prev) => ({ ...prev, [field]: message }));
    setErrorGeneral("Revisá los datos marcados en el formulario.");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!solicitud || !titular || !coincideCantidad || isSubmitting) return;

    setIntentoGuardar(true);
    if (erroresDni.hayErrores) {
      setErrorGeneral("Revisá los datos marcados en el formulario.");
      return;
    }

    limpiarErrores();
    setIsSubmitting(true);
    try {
      const { solicitud: actualizada } = await solicitudesApi.actualizarSolicitud(solicitud.id, {
        servicioId: solicitud.servicioId,
        fechaTentativa,
        cantidadPasajeros: cantidadDeclarada,
        pasajeros: [titular, ...acompanantes].map(aPasajeroInput),
      });
      showToast({
        title: `Solicitud ${actualizada.codigo} actualizada`,
        description: "Los cambios se guardaron correctamente.",
      });
      navigate(`/panel/solicitudes/${actualizada.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        aplicarErrorBackend(err.field, err.message);
      } else {
        setErrorGeneral("No se pudo guardar la solicitud. Probá de nuevo en unos minutos.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-2 py-24 text-gray-500">
        <Loader2 size={24} className="animate-spin" aria-hidden="true" />
        <p className="text-sm">Cargando...</p>
      </div>
    );
  }

  if (loadError || !solicitud || !titular) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
        <p className="text-sm text-gray-600">{loadError ?? "Solicitud no encontrada"}</p>
      </div>
    );
  }

  if (!ESTADOS_EDITABLES.includes(solicitud.estado)) {
    return null;
  }

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Panel", to: "/panel" },
          { label: "Solicitudes", to: "/panel/solicitudes" },
          { label: solicitud.codigo, to: `/panel/solicitudes/${solicitud.id}` },
          { label: "Editar" },
        ]}
      />

      <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
        Editar solicitud — {solicitud.codigo}
      </h1>

      {errorGeneral && (
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {errorGeneral}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Datos del viaje</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="servicio" label="Servicio">
              <input
                id="servicio"
                type="text"
                disabled
                value={solicitud.servicio.nombre}
                className={`${inputClassName(false)} cursor-not-allowed bg-gray-50 text-gray-500`}
              />
            </FormField>

            <FormField
              id="fechaTentativa"
              label="Fecha tentativa"
              error={erroresCampos.fechaTentativa}
            >
              <input
                id="fechaTentativa"
                type="date"
                required
                min={hoyISO()}
                value={fechaTentativa}
                onChange={(event) => setFechaTentativa(event.target.value)}
                className={inputClassName(!!erroresCampos.fechaTentativa)}
              />
            </FormField>

            <FormField
              id="cantidadPasajeros"
              label="Cantidad de pasajeros"
              error={erroresCampos.cantidadPasajeros}
            >
              <input
                id="cantidadPasajeros"
                type="number"
                required
                min={1}
                max={60}
                value={cantidadPasajeros}
                onChange={(event) => setCantidadPasajeros(event.target.value)}
                className={inputClassName(!!erroresCampos.cantidadPasajeros)}
              />
            </FormField>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Datos del titular</h2>
          <div className="mt-4">
            <PasajeroCampos
              idPrefix="titular"
              valores={titular}
              errores={{ ...erroresTitular, dni: erroresDni.mensajes[0] }}
              onChange={setTitular}
              onBlurCampo={(campo) => {
                if (campo === "dni") tocarDni(0);
              }}
              paises={paises}
              provinciasDelPais={provinciasPorPais[titular.residenciaPaisId]}
              onNecesitaProvincias={asegurarProvincias}
              mostrarContacto
              fechaMaximaNacimiento={hoyISO()}
            />
          </div>

          <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={titular.viaja}
              onChange={(event) => setTitular({ ...titular, viaja: event.target.checked })}
              className="h-4 w-4 rounded border-gray-300 text-orange-500 focus-visible:ring-2 focus-visible:ring-gray-900"
            />
            El titular viaja
          </label>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Acompañantes</h2>
          <div className="mt-4">
            <AcompanantesEditor
              acompanantes={acompanantes}
              onChange={setAcompanantes}
              errores={acompanantes.map((_, i) => ({
                ...(erroresAcompanantes[i] ?? {}),
                dni: erroresDni.mensajes[i + 1],
              }))}
              onBlurCampo={(index, campo) => {
                if (campo === "dni") tocarDni(index + 1);
              }}
              paises={paises}
              provinciasPorPais={provinciasPorPais}
              onNecesitaProvincias={asegurarProvincias}
              fechaMaximaNacimiento={hoyISO()}
            />
          </div>
        </div>

        <div
          className={`flex items-center gap-2 rounded-lg border p-4 text-sm ${
            coincideCantidad
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          <Users size={16} className="flex-shrink-0" aria-hidden="true" />
          {coincideCantidad
            ? `Cargaste ${cantidadQueViajan} de ${cantidadDeclarada} pasajeros.`
            : `Cargaste ${cantidadQueViajan} pasajero${cantidadQueViajan === 1 ? "" : "s"}, pero declaraste ${cantidadDeclarada || 0}. Ajustá la cantidad o los pasajeros para que coincidan.`}
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(`/panel/solicitudes/${solicitud.id}`)}
            disabled={isSubmitting}
            className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!coincideCantidad || isSubmitting}
            className="flex h-11 items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Guardar cambios
          </button>
        </div>
      </form>
    </>
  );
}
