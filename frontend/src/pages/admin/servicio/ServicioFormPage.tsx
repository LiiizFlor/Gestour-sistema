import { FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Info, Loader2, X } from "lucide-react";
import * as serviciosApi from "../../../api/servicios";
import * as lugaresApi from "../../../api/lugares";
import * as imagenesApi from "../../../api/servicioImagenes";
import { ApiError } from "../../../api/client";
import { Lugar } from "../../../types/lugar";
import { ImagenServicio, NivelDificultad, ServicioDetalle, ServicioInput, TipoServicio } from "../../../types/servicio";
import { Breadcrumb } from "../../../components/Breadcrumb";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { DatosGeneralesSection } from "./DatosGeneralesSection";
import { RecorridoSection } from "./RecorridoSection";
import { ContenidoSection } from "./ContenidoSection";
import { ImagenesSection } from "./ImagenesSection";
import { ImagenesBorrador } from "./ImagenesBorrador";
import { FieldErrors, FORM_INICIAL, FormState, UpdateField } from "./servicioForm.types";

interface EstadoNavegacionCreacion {
  recienCreado?: boolean;
  imagenesSubidas?: number;
  errorImagenes?: string | null;
}

function servicioToFormState(servicio: ServicioDetalle): FormState {
  return {
    tipo: servicio.tipo,
    nombre: servicio.nombre,
    descripcion: servicio.descripcion,
    duracionMinutos: String(servicio.duracionMinutos),
    nivelDificultad: servicio.nivelDificultad ?? "",
    origenId: servicio.origenId,
    destinoId: servicio.destinoId,
    paradas: servicio.paradas
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((parada) => ({
        lugarId: parada.lugarId,
        nombre: parada.lugar.nombre,
        latitud: parada.lugar.latitud,
        longitud: parada.lugar.longitud,
      })),
    recomendaciones: servicio.recomendaciones,
    incluye: servicio.incluye,
    noIncluye: servicio.noIncluye,
    actividades: servicio.actividades,
    precaucionesSeguridad: servicio.precaucionesSeguridad,
    idiomas: servicio.idiomas,
    puntoDeEncuentro: servicio.puntoDeEncuentro ?? "",
    preguntasFrecuentes: servicio.preguntasFrecuentes
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((pregunta) => ({ pregunta: pregunta.pregunta, respuesta: pregunta.respuesta })),
  };
}

function validate(form: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (!form.tipo) errors.tipo = "Elegí excursión o traslado";
  if (!form.nombre.trim()) errors.nombre = "El nombre es obligatorio";
  if (!form.descripcion.trim()) errors.descripcion = "La descripción es obligatoria";

  const duracion = Number(form.duracionMinutos);
  if (!form.duracionMinutos.trim() || Number.isNaN(duracion) || duracion < 1) {
    errors.duracionMinutos = "Ingresá una duración válida en minutos";
  }

  if (form.tipo === "EXCURSION" && !form.nivelDificultad) {
    errors.nivelDificultad = "El nivel de dificultad es obligatorio para una excursión";
  }

  if (!form.origenId) errors.origenId = "Seleccioná el origen";
  if (!form.destinoId) errors.destinoId = "Seleccioná el destino";
  if (form.origenId && form.destinoId && form.origenId === form.destinoId) {
    errors.destinoId = "El destino tiene que ser distinto del origen";
  }

  return errors;
}

function mapearErrorDeReferencia(message: string): "origenId" | "destinoId" | "paradas" | null {
  if (message.includes("origen")) return "origenId";
  if (message.includes("destino")) return "destinoId";
  if (message.includes("parada")) return "paradas";
  return null;
}

export function ServicioFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormState>(FORM_INICIAL);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [isLoadingLugares, setIsLoadingLugares] = useState(true);

  const [servicio, setServicio] = useState<ServicioDetalle | null>(null);
  const [isLoadingServicio, setIsLoadingServicio] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [imagenes, setImagenes] = useState<ImagenServicio[]>([]);
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [confirmVolver, setConfirmVolver] = useState(false);
  const [destinoPendiente, setDestinoPendiente] = useState("/panel/servicios");

  const [avisoCreacion] = useState<EstadoNavegacionCreacion | null>(
    () => (location.state as EstadoNavegacionCreacion | null) ?? null,
  );
  const [mostrarAvisoCreacion, setMostrarAvisoCreacion] = useState(
    Boolean(avisoCreacion?.recienCreado),
  );

  // Limpiamos el estado de navegación para que un F5 no vuelva a mostrar el aviso.
  useEffect(() => {
    if (avisoCreacion) {
      window.history.replaceState({}, "");
    }
    // Solo al montar: limpia el estado de navegación una vez leído.
  }, [avisoCreacion]);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingLugares(true);

    lugaresApi
      .listLugares({ page: 1, limit: 100, activo: true })
      .then((response) => {
        if (!cancelled) setLugares(response.lugares);
      })
      .catch(() => {
        if (!cancelled) setLugares([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLugares(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!id) {
      setIsLoadingServicio(false);
      return;
    }

    let cancelled = false;
    setIsLoadingServicio(true);
    setLoadError(null);

    serviciosApi
      .getServicio(id)
      .then(({ servicio: cargado }) => {
        if (cancelled) return;
        setServicio(cargado);
        setForm(servicioToFormState(cargado));
        setImagenes(cargado.imagenes);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof ApiError ? err.message : "No se pudo cargar el servicio");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingServicio(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    function handler(event: BeforeUnloadEvent) {
      if (isDirty) {
        event.preventDefault();
      }
    }

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const updateField: UpdateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value } as FormState;
      if (field === "tipo" && value === "TRASLADO") {
        next.paradas = [];
        next.nivelDificultad = "";
      }
      return next;
    });
    setIsDirty(true);
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  function irA(destino: string) {
    if (isDirty) {
      setDestinoPendiente(destino);
      setConfirmVolver(true);
      return;
    }
    navigate(destino);
  }

  function handleVolver() {
    irA("/panel/servicios");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError(null);

    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    const payload: ServicioInput = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      tipo: form.tipo as TipoServicio,
      duracionMinutos: Number(form.duracionMinutos),
      nivelDificultad:
        form.tipo === "EXCURSION" ? (form.nivelDificultad as NivelDificultad) : undefined,
      origenId: form.origenId,
      destinoId: form.destinoId,
      recomendaciones: form.recomendaciones,
      incluye: form.incluye,
      noIncluye: form.noIncluye,
      actividades: form.actividades,
      precaucionesSeguridad: form.precaucionesSeguridad,
      idiomas: form.idiomas,
      puntoDeEncuentro: form.puntoDeEncuentro.trim() || undefined,
      paradas: form.paradas.map((parada, index) => ({
        lugarId: parada.lugarId,
        orden: index + 1,
      })),
      preguntasFrecuentes: form.preguntasFrecuentes.map((pregunta, index) => ({
        pregunta: pregunta.pregunta.trim(),
        respuesta: pregunta.respuesta.trim(),
        orden: index + 1,
      })),
    };

    try {
      if (id) {
        const { servicio: actualizado } = await serviciosApi.updateServicio(id, payload);
        setIsDirty(false);
        navigate("/panel/servicios", {
          state: { servicioGuardado: true, nombre: actualizado.nombre },
        });
        return;
      }

      const { servicio: creado } = await serviciosApi.createServicio(payload);
      setIsDirty(false);

      let imagenesSubidas = 0;
      let errorImagenes: string | null = null;

      if (stagedFiles.length > 0) {
        try {
          const { imagenes: subidas } = await imagenesApi.subirImagenes(
            creado.id,
            stagedFiles,
          );
          imagenesSubidas = subidas.length;
        } catch (err) {
          errorImagenes =
            err instanceof ApiError ? err.message : "No se pudieron subir las imágenes";
        }
      }

      navigate(`/panel/servicios/${creado.id}/editar`, {
        replace: true,
        state: { recienCreado: true, imagenesSubidas, errorImagenes },
      });
    } catch (err) {
      if (err instanceof ApiError) {
        const campo = mapearErrorDeReferencia(err.message);
        if (campo) {
          setFieldErrors((prev) => ({ ...prev, [campo]: err.message }));
        } else {
          setGeneralError(err.message);
        }
      } else {
        setGeneralError("No se pudo guardar el servicio. Intentá nuevamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoadingLugares || isLoadingServicio) {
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

  const lugaresOrigenDestino = lugares.filter((lugar) => lugar.puedeSerOrigenODestino);
  const lugaresParada = lugares.filter((lugar) => lugar.puedeSerParada);

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Panel", onClick: () => irA("/panel") },
          { label: "Servicios", onClick: () => irA("/panel/servicios") },
          { label: isEdit ? "Editar servicio" : "Nuevo servicio" },
        ]}
      />

      <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
        {isEdit ? "Editar servicio" : "Nuevo servicio"}
      </h1>

      {mostrarAvisoCreacion && (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
          <Info size={18} className="mt-0.5 flex-shrink-0 text-orange-600" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-medium text-orange-900">Servicio creado</p>
            <p className="mt-0.5 text-sm text-orange-700">
              {avisoCreacion?.imagenesSubidas
                ? `Se subieron ${avisoCreacion.imagenesSubidas} imagen${
                    avisoCreacion.imagenesSubidas === 1 ? "" : "es"
                  }. Podés seguir ajustándolas más abajo.`
                : "Ahora podés cargar las imágenes del servicio en la sección de abajo."}
            </p>
            {avisoCreacion?.errorImagenes && (
              <p className="mt-1 text-sm text-red-600">
                Ojo: no se pudieron subir las imágenes ({avisoCreacion.errorImagenes}). Podés
                reintentar más abajo.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMostrarAvisoCreacion(false)}
            aria-label="Cerrar aviso"
            className="text-orange-400 outline-none transition-colors hover:text-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        <DatosGeneralesSection form={form} errors={fieldErrors} onChange={updateField} />
        <RecorridoSection
          form={form}
          errors={fieldErrors}
          onChange={updateField}
          lugaresOrigenDestino={lugaresOrigenDestino}
          lugaresParada={lugaresParada}
        />
        <ContenidoSection form={form} onChange={updateField} />

        {isEdit && servicio ? (
          <ImagenesSection
            servicioId={servicio.id}
            imagenes={imagenes}
            onImagenesChange={setImagenes}
          />
        ) : (
          <ImagenesBorrador
            archivos={stagedFiles}
            onChange={(archivos) => {
              setStagedFiles(archivos);
              setIsDirty(true);
            }}
          />
        )}

        {generalError && (
          <p role="alert" className="text-sm text-red-600">
            {generalError}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={handleVolver}
            disabled={isSubmitting}
            className="h-11 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 outline-none transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 items-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-orange-600 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {isEdit ? "Guardar cambios" : "Crear servicio"}
          </button>
        </div>
      </form>

      {confirmVolver && (
        <ConfirmDialog
          title="Salir sin guardar"
          description="Tenés cambios sin guardar. Si salís ahora, se van a perder."
          confirmLabel="Salir sin guardar"
          destructive
          onConfirm={() => navigate(destinoPendiente)}
          onCancel={() => setConfirmVolver(false)}
        />
      )}
    </>
  );
}
