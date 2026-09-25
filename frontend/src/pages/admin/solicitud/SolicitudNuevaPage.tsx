import { FormEvent, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, Users } from "lucide-react";
import * as solicitudesApi from "../../../api/solicitudes";
import * as serviciosApi from "../../../api/servicios";
import { listPaisesPublicos, listProvinciasPublicas } from "../../../api/paisesPublicos";
import { ApiError } from "../../../api/client";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { ServicioResumenFila } from "../../../types/servicio";
import { Pais, Provincia } from "../../../types/pais";
import { OrigenSolicitudManual, PasajeroSolicitudInput } from "../../../types/solicitud";
import { FormField, inputClassName } from "../servicio/FormField";
import {
  crearPasajeroVacio,
  ErroresPasajero,
  PasajeroCampos,
  PasajeroFormState,
} from "../../publico/PasajeroCampos";
import { AcompanantesEditor } from "../../publico/AcompanantesEditor";
import { ORIGEN_LABELS } from "./solicitud.labels";

const ORIGENES_MANUALES: OrigenSolicitudManual[] = ["WHATSAPP", "TELEFONO", "PRESENCIAL"];

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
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

export function SolicitudNuevaPage() {
  const navigate = useNavigate();

  const [servicios, setServicios] = useState<ServicioResumenFila[]>([]);
  const [paises, setPaises] = useState<Pais[]>([]);
  const [provinciasPorPais, setProvinciasPorPais] = useState<Record<string, Provincia[]>>({});
  const provinciasSolicitadas = useMemo(() => new Set<string>(), []);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [origen, setOrigen] = useState<OrigenSolicitudManual | "">("");
  const [servicioId, setServicioId] = useState("");
  const [fechaTentativa, setFechaTentativa] = useState("");
  const [cantidadPasajeros, setCantidadPasajeros] = useState("1");
  const [titular, setTitular] = useState<PasajeroFormState>(() => crearPasajeroVacio(true));
  const [acompanantes, setAcompanantes] = useState<PasajeroFormState[]>([]);

  const [erroresCampos, setErroresCampos] = useState<Record<string, string>>({});
  const [erroresTitular, setErroresTitular] = useState<ErroresPasajero>({});
  const [erroresAcompanantes, setErroresAcompanantes] = useState<ErroresPasajero[]>([]);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);

    Promise.all([
      serviciosApi.listServicios({ page: 1, limit: 100, activo: true }),
      listPaisesPublicos(),
    ])
      .then(([serviciosResponse, paisesResponse]) => {
        setServicios(serviciosResponse.servicios);
        setPaises(paisesResponse.paises);
      })
      .catch((err) => {
        setLoadError(
          err instanceof ApiError ? err.message : "No se pudo cargar la información necesaria",
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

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
  const cantidadQueViajan = (titular.viaja ? 1 : 0) + acompanantes.length;
  const coincideCantidad = cantidadDeclarada > 0 && cantidadQueViajan === cantidadDeclarada;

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
    if (!coincideCantidad || isSubmitting) return;

    limpiarErrores();

    if (!origen) {
      setErrorGeneral("Seleccioná el canal por el que llegó el cliente.");
      return;
    }
    if (!servicioId) {
      setErroresCampos((prev) => ({ ...prev, servicioId: "Seleccioná el servicio" }));
      return;
    }

    setIsSubmitting(true);
    try {
      const { solicitud } = await solicitudesApi.createSolicitud({
        origen,
        servicioId,
        fechaTentativa,
        cantidadPasajeros: cantidadDeclarada,
        pasajeros: [titular, ...acompanantes].map(aPasajeroInput),
      });
      navigate(`/panel/solicitudes/${solicitud.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        aplicarErrorBackend(err.field, err.message);
      } else {
        setErrorGeneral("No se pudo crear la solicitud. Probá de nuevo en unos minutos.");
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

  if (loadError) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <AlertCircle size={28} className="text-red-500" aria-hidden="true" />
        <p className="text-sm text-gray-600">{loadError}</p>
      </div>
    );
  }

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Panel", to: "/panel" },
          { label: "Solicitudes", to: "/panel/solicitudes" },
          { label: "Nueva" },
        ]}
      />

      <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">Nueva solicitud</h1>
      <p className="mt-1 text-sm text-gray-500">
        Cargá una solicitud recibida por WhatsApp, teléfono o de forma presencial.
      </p>

      {errorGeneral && (
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {errorGeneral}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Canal de contacto</h2>
          <div className="mt-4 max-w-xs">
            <FormField id="origen" label="¿Por dónde llegó el cliente?">
              <select
                id="origen"
                value={origen}
                onChange={(event) => setOrigen(event.target.value as OrigenSolicitudManual)}
                className={inputClassName(false)}
              >
                <option value="">Seleccionar...</option>
                {ORIGENES_MANUALES.map((valor) => (
                  <option key={valor} value={valor}>
                    {ORIGEN_LABELS[valor]}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-gray-900">Datos del viaje</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="servicioId" label="Servicio" error={erroresCampos.servicioId}>
              <select
                id="servicioId"
                value={servicioId}
                onChange={(event) => setServicioId(event.target.value)}
                className={inputClassName(!!erroresCampos.servicioId)}
              >
                <option value="">Seleccionar...</option>
                {servicios.map((servicio) => (
                  <option key={servicio.id} value={servicio.id}>
                    {servicio.nombre}
                  </option>
                ))}
              </select>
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
              errores={erroresTitular}
              onChange={setTitular}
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
              errores={erroresAcompanantes}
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
            onClick={() => navigate("/panel/solicitudes")}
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
            Crear solicitud
          </button>
        </div>
      </form>
    </>
  );
}
