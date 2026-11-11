import { EstadoSolicitud, OrigenSolicitud, Prisma, Solicitud, TipoPago } from "@prisma/client";
import {
  calcularSaldoPendiente,
  fechaLocal,
  MENSAJE_FECHA_ANTERIOR_COTIZACION,
  MENSAJE_FECHA_ANTERIOR_SENIA,
  mismoMonto,
} from "@gestour/shared";
import { prisma } from "../../lib/prisma";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors";
import * as viajeService from "../viaje/viaje.service";
import * as notificacionService from "../notificacion/notificacion.service";
import {
  ActualizarSolicitudInput,
  CancelarSolicitudInput,
  ConfirmarSolicitudInput,
  CotizarSolicitudInput,
  CrearSolicitudManualInput,
  CrearSolicitudPublicaInput,
  ListSolicitudesQuery,
  PagoTotalSolicitudInput,
  PasajeroInput,
  SenarSolicitudInput,
} from "./solicitud.schema";

const listInclude = {
  servicio: { select: { id: true, nombre: true, tipo: true } },
  pasajeros: { where: { esTitular: true }, take: 1 },
} satisfies Prisma.SolicitudInclude;
export type SolicitudListItem = Prisma.SolicitudGetPayload<{ include: typeof listInclude }> & {
  fechaEstado: Date;
};

const detalleInclude = {
  servicio: true,
  pasajeros: {
    include: {
      nacionalidadPais: true,
      residenciaPais: true,
      residenciaProvincia: true,
    },
  },
  historial: {
    orderBy: { createdAt: "asc" as const },
    include: { usuario: { select: { id: true, nombre: true, apellido: true } } },
  },
  pagos: { orderBy: { fecha: "asc" as const } },
  viaje: {
    include: { asignaciones: { include: { vehiculo: true, conductor: true } } },
  },
} satisfies Prisma.SolicitudInclude;
export type SolicitudDetalle = Prisma.SolicitudGetPayload<{ include: typeof detalleInclude }>;

interface PaginatedSolicitudes {
  solicitudes: SolicitudListItem[];
  pagination: { total: number; page: number; totalPages: number };
}

export interface ResumenSolicitudes {
  pendientes: number;
  cotizadas: number;
  seniadas: number;
  confirmadas: number;
  canceladas: number;
  ultimosTreintaDias: number;
}

// Único lugar del módulo que conoce qué transiciones son válidas. CONFIRMADA
// y CANCELADA son terminales: una vez pagado el saldo no hay vuelta atrás,
// y una cancelada no revive. COTIZADA → CONFIRMADA es el pago total: el
// turista paga todo sin dejar seña.
const TRANSICIONES_VALIDAS: Record<EstadoSolicitud, EstadoSolicitud[]> = {
  PENDIENTE: ["COTIZADA", "CANCELADA"],
  COTIZADA: ["SENIADA", "CONFIRMADA", "CANCELADA"],
  SENIADA: ["CONFIRMADA", "CANCELADA"],
  CONFIRMADA: [],
  CANCELADA: [],
};

async function cambiarEstado(
  tx: Prisma.TransactionClient,
  solicitud: Solicitud,
  destino: EstadoSolicitud,
  usuarioId: string | null,
  datosExtra: Prisma.SolicitudUpdateInput = {},
): Promise<void> {
  if (!TRANSICIONES_VALIDAS[solicitud.estado].includes(destino)) {
    throw new ConflictError(
      `No se puede pasar la solicitud de estado ${solicitud.estado} a ${destino}`,
    );
  }

  await tx.solicitud.update({
    where: { id: solicitud.id },
    data: { estado: destino, ...datosExtra },
  });
  await tx.historialEstadoSolicitud.create({
    data: { solicitudId: solicitud.id, estado: destino, usuarioId },
  });
}

async function generarCodigoSolicitud(tx: Prisma.TransactionClient): Promise<string> {
  const [{ siguiente }] = await tx.$queryRaw<{ siguiente: number }[]>`
    SELECT nextval('solicitud_codigo_seq')::int AS siguiente
  `;
  return `SOL-${siguiente.toString().padStart(4, "0")}`;
}

async function assertServicioExistenteYActivo(servicioId: string): Promise<void> {
  const servicio = await prisma.servicio.findUnique({ where: { id: servicioId } });

  if (!servicio || !servicio.activo) {
    throw new ValidationError(
      "El servicio tiene que ser un servicio existente y activo",
      undefined,
      "servicioId",
    );
  }
}

async function assertPaisExistente(paisId: string, mensaje: string, field: string): Promise<void> {
  const pais = await prisma.pais.findUnique({ where: { id: paisId } });

  if (!pais) {
    throw new ValidationError(mensaje, undefined, field);
  }
}

async function validarResidencia(pasajero: PasajeroInput, indice: number): Promise<void> {
  const paisResidencia = await prisma.pais.findUnique({
    where: { id: pasajero.residenciaPaisId },
  });

  if (!paisResidencia) {
    throw new ValidationError(
      "El país de residencia tiene que ser un país válido",
      undefined,
      `pasajeros.${indice}.residenciaPaisId`,
    );
  }

  const esArgentina = paisResidencia.nombre === "Argentina";

  if (esArgentina && !pasajero.residenciaProvinciaId) {
    throw new ValidationError(
      "La provincia de residencia es obligatoria cuando el país es Argentina",
      undefined,
      `pasajeros.${indice}.residenciaProvinciaId`,
    );
  }

  if (!esArgentina && pasajero.residenciaProvinciaId) {
    throw new ValidationError(
      "La provincia de residencia solo aplica cuando el país es Argentina",
      undefined,
      `pasajeros.${indice}.residenciaProvinciaId`,
    );
  }

  if (pasajero.residenciaProvinciaId) {
    const provincia = await prisma.provincia.findUnique({
      where: { id: pasajero.residenciaProvinciaId },
    });

    if (!provincia || provincia.paisId !== pasajero.residenciaPaisId) {
      throw new ValidationError(
        "La provincia tiene que pertenecer al país de residencia indicado",
        undefined,
        `pasajeros.${indice}.residenciaProvinciaId`,
      );
    }
  }
}

async function validarPasajeros(pasajeros: PasajeroInput[]): Promise<void> {
  for (let indice = 0; indice < pasajeros.length; indice++) {
    await assertPaisExistente(
      pasajeros[indice].nacionalidadPaisId,
      "La nacionalidad tiene que ser un país válido",
      `pasajeros.${indice}.nacionalidadPaisId`,
    );
    await validarResidencia(pasajeros[indice], indice);
  }
}

function datosPasajero(pasajero: PasajeroInput): Prisma.PasajeroCreateWithoutSolicitudInput {
  return {
    nombre: pasajero.nombre,
    apellido: pasajero.apellido,
    dni: pasajero.dni,
    fechaNacimiento: pasajero.fechaNacimiento,
    telefono: pasajero.telefono ?? null,
    email: pasajero.email ?? null,
    esTitular: pasajero.esTitular,
    viaja: pasajero.viaja,
    nacionalidadPais: { connect: { id: pasajero.nacionalidadPaisId } },
    residenciaPais: { connect: { id: pasajero.residenciaPaisId } },
    ...(pasajero.residenciaProvinciaId
      ? { residenciaProvincia: { connect: { id: pasajero.residenciaProvinciaId } } }
      : {}),
  };
}

interface CrearSolicitudOpciones {
  origen: OrigenSolicitud;
  creadaPorId: string | null;
}

async function crearSolicitudBase(
  input: CrearSolicitudPublicaInput,
  opciones: CrearSolicitudOpciones,
): Promise<SolicitudDetalle> {
  await assertServicioExistenteYActivo(input.servicioId);
  await validarPasajeros(input.pasajeros);

  const solicitudId = await prisma.$transaction(async (tx) => {
    const codigo = await generarCodigoSolicitud(tx);

    const solicitud = await tx.solicitud.create({
      data: {
        codigo,
        servicioId: input.servicioId,
        fechaTentativa: input.fechaTentativa,
        cantidadPasajeros: input.cantidadPasajeros,
        // La que eligió el turista; el administrativo puede cambiarla al cotizar.
        modalidad: input.modalidad,
        origen: opciones.origen,
        estado: "PENDIENTE",
        creadaPorId: opciones.creadaPorId,
        pasajeros: { create: input.pasajeros.map(datosPasajero) },
      },
    });

    await tx.historialEstadoSolicitud.create({
      data: { solicitudId: solicitud.id, estado: "PENDIENTE", usuarioId: opciones.creadaPorId },
    });

    return solicitud.id;
  });

  //return getSolicitudById(solicitudId);
  const solicitud = await getSolicitudById(solicitudId);
 
  // Notificación para el panel interno
  const titular = solicitud.pasajeros.find((p) => p.esTitular);
  const nombreTitular = titular
    ? `${titular.nombre} ${titular.apellido}`
    : "Turista";
 
  await notificacionService.crearNotificacion({
    tipo: "NUEVA_SOLICITUD",
    titulo: `Nueva solicitud: ${solicitud.codigo}`,
    mensaje: `${nombreTitular} solicitó "${solicitud.servicio.nombre}" para el ${new Date(solicitud.fechaTentativa).toLocaleDateString("es-AR")} — ${solicitud.cantidadPasajeros} pasajero${solicitud.cantidadPasajeros === 1 ? "" : "s"}.`,
    solicitudId: solicitud.id,
  });
 
  return solicitud;
}

export async function crearSolicitudPublica(
  input: CrearSolicitudPublicaInput,
): Promise<SolicitudDetalle> {
  return crearSolicitudBase(input, { origen: "WEB", creadaPorId: null });
}

export async function crearSolicitudManual(
  input: CrearSolicitudManualInput,
  usuarioId: string,
): Promise<SolicitudDetalle> {
  return crearSolicitudBase(input, { origen: input.origen, creadaPorId: usuarioId });
}

// Fecha en la que la solicitud entró a su estado actual. En PENDIENTE es la
// fecha de creación; para el resto, la transición vive en el historial y no
// se duplica como columna de Solicitud (las transiciones son de avance único
// entre estados, así que a lo sumo hay una fila de historial con ese estado).
function calcularFechaEstado(
  solicitud: { estado: EstadoSolicitud; createdAt: Date; id: string },
  historialPorSolicitud: Map<string, Date>,
): Date {
  if (solicitud.estado === "PENDIENTE") {
    return solicitud.createdAt;
  }
  return historialPorSolicitud.get(solicitud.id) ?? solicitud.createdAt;
}

export async function listSolicitudes(
  query: ListSolicitudesQuery,
): Promise<PaginatedSolicitudes> {
  const { page, limit, search, estado, servicioId, origen, fechaDesde, fechaHasta, ordenFecha } =
    query;

  const condiciones: Prisma.SolicitudWhereInput[] = [];

  if (estado) {
    condiciones.push({ estado });
  }

  if (servicioId) {
    condiciones.push({ servicioId });
  }

  if (origen) {
    condiciones.push({ origen });
  }

  if (fechaDesde || fechaHasta) {
    condiciones.push({
      fechaTentativa: {
        ...(fechaDesde ? { gte: fechaDesde } : {}),
        ...(fechaHasta ? { lte: fechaHasta } : {}),
      },
    });
  }

  if (search) {
    condiciones.push({
      OR: [
        { codigo: { contains: search, mode: "insensitive" } },
        {
          pasajeros: {
            some: { esTitular: true, apellido: { contains: search, mode: "insensitive" } },
          },
        },
      ],
    });
  }

  const where: Prisma.SolicitudWhereInput = condiciones.length > 0 ? { AND: condiciones } : {};

  const solicitudes = await prisma.solicitud.findMany({ where, include: listInclude });

  const historial = await prisma.historialEstadoSolicitud.findMany({
    where: { solicitudId: { in: solicitudes.map((s) => s.id) } },
    select: { solicitudId: true, estado: true, createdAt: true },
  });

  const estadoPorSolicitud = new Map(solicitudes.map((s) => [s.id, s.estado]));
  const historialPorSolicitud = new Map<string, Date>();
  for (const entrada of historial) {
    if (entrada.estado !== estadoPorSolicitud.get(entrada.solicitudId)) continue;
    const actual = historialPorSolicitud.get(entrada.solicitudId);
    if (!actual || entrada.createdAt > actual) {
      historialPorSolicitud.set(entrada.solicitudId, entrada.createdAt);
    }
  }

  const conFechaEstado: SolicitudListItem[] = solicitudes.map((solicitud) => ({
    ...solicitud,
    fechaEstado: calcularFechaEstado(solicitud, historialPorSolicitud),
  }));

  conFechaEstado.sort((a, b) =>
    ordenFecha === "asc"
      ? a.fechaEstado.getTime() - b.fechaEstado.getTime()
      : b.fechaEstado.getTime() - a.fechaEstado.getTime(),
  );

  const total = conFechaEstado.length;
  const start = (page - 1) * limit;
  const solicitudesPagina = conFechaEstado.slice(start, start + limit);

  return {
    solicitudes: solicitudesPagina,
    pagination: { total, page, totalPages: Math.max(Math.ceil(total / limit), 1) },
  };
}

export async function getResumenSolicitudes(): Promise<ResumenSolicitudes> {
  const hace30Dias = new Date();
  hace30Dias.setUTCDate(hace30Dias.getUTCDate() - 30);

  const [pendientes, cotizadas, seniadas, confirmadas, canceladas, ultimosTreintaDias] =
    await prisma.$transaction([
      prisma.solicitud.count({ where: { estado: "PENDIENTE" } }),
      prisma.solicitud.count({ where: { estado: "COTIZADA" } }),
      prisma.solicitud.count({ where: { estado: "SENIADA" } }),
      prisma.solicitud.count({ where: { estado: "CONFIRMADA" } }),
      prisma.solicitud.count({ where: { estado: "CANCELADA" } }),
      prisma.solicitud.count({ where: { createdAt: { gte: hace30Dias } } }),
    ]);

  return { pendientes, cotizadas, seniadas, confirmadas, canceladas, ultimosTreintaDias };
}

export async function getSolicitudById(id: string): Promise<SolicitudDetalle> {
  const solicitud = await prisma.solicitud.findUnique({
    where: { id },
    include: detalleInclude,
  });

  if (!solicitud) {
    throw new NotFoundError("Solicitud no encontrada");
  }

  return solicitud;
}

async function getSolicitudOrThrow(id: string): Promise<Solicitud> {
  const solicitud = await prisma.solicitud.findUnique({ where: { id } });

  if (!solicitud) {
    throw new NotFoundError("Solicitud no encontrada");
  }

  return solicitud;
}

export async function actualizarSolicitud(
  id: string,
  input: ActualizarSolicitudInput,
): Promise<SolicitudDetalle> {
  const solicitud = await getSolicitudOrThrow(id);

  if (solicitud.estado !== "PENDIENTE" && solicitud.estado !== "COTIZADA") {
    throw new ConflictError(
      `No se puede editar una solicitud en estado ${solicitud.estado}`,
    );
  }

  await assertServicioExistenteYActivo(input.servicioId);
  await validarPasajeros(input.pasajeros);

  await prisma.$transaction(async (tx) => {
    await tx.pasajero.deleteMany({ where: { solicitudId: id } });

    await tx.solicitud.update({
      where: { id },
      data: {
        servicioId: input.servicioId,
        fechaTentativa: input.fechaTentativa,
        cantidadPasajeros: input.cantidadPasajeros,
        pasajeros: { create: input.pasajeros.map(datosPasajero) },
      },
    });
  });

  return getSolicitudById(id);
}

export async function cotizarSolicitud(
  id: string,
  input: CotizarSolicitudInput,
  usuarioId: string,
): Promise<SolicitudDetalle> {
  const solicitud = await getSolicitudOrThrow(id);

  await prisma.$transaction(async (tx) => {
    await cambiarEstado(tx, solicitud, "COTIZADA", usuarioId, {
      montoCotizado: input.montoCotizado,
      modalidad: input.modalidad,
    });
  });

  return getSolicitudById(id);
}

export async function cancelarSolicitud(
  id: string,
  input: CancelarSolicitudInput,
  usuarioId: string,
): Promise<SolicitudDetalle> {
  const solicitud = await getSolicitudOrThrow(id);

  await prisma.$transaction(async (tx) => {
    await cambiarEstado(tx, solicitud, "CANCELADA", usuarioId, {
      motivoCancelacion: input.motivoCancelacion,
    });
  });

  return getSolicitudById(id);
}

// La ocupación de un viaje se calcula sumando sus solicitudes, no con un
// contador propio en Viaje: sin este lock, dos señas concurrentes al mismo
// viaje leerían la misma capacidad libre antes de que ninguna confirmara, y
// las dos entrarían aunque juntas superen el cupo. FOR UPDATE serializa: la
// segunda transacción espera a que la primera confirme o revierta, y recién
// ahí vuelve a contar los pasajeros ya ocupados.
async function bloquearViajeParaActualizar(
  tx: Prisma.TransactionClient,
  viajeId: string,
): Promise<void> {
  await tx.$queryRaw`SELECT id FROM viaje WHERE id = ${viajeId} FOR UPDATE`;
}

// Suma la solicitud a un viaje compartido ya existente. Revalida todo dentro
// de la misma transacción del señar: el viaje pudo cambiar de estado o
// llenarse entre que el administrativo lo eligió en el panel y confirmó.
async function sumarseAViajeExistente(
  tx: Prisma.TransactionClient,
  viajeId: string,
  solicitud: Solicitud,
): Promise<string> {
  await bloquearViajeParaActualizar(tx, viajeId);

  const viaje = await tx.viaje.findUnique({ where: { id: viajeId } });

  if (!viaje) {
    throw new NotFoundError("El viaje elegido no existe");
  }
  if (viaje.estado !== "PROGRAMADO") {
    throw new ConflictError("El viaje elegido ya no está programado");
  }
  if (viaje.modalidad !== solicitud.modalidad) {
    throw new ConflictError("El viaje elegido no coincide con la modalidad de la solicitud");
  }
  if (viaje.servicioId !== solicitud.servicioId) {
    throw new ConflictError("El viaje elegido no corresponde al servicio de la solicitud");
  }

  const disponibles = await viajeService.getCompartidosDisponibles(
    { servicioId: viaje.servicioId, fecha: viaje.fecha, pasajeros: solicitud.cantidadPasajeros },
    tx,
  );
  const propio = disponibles.find((v) => v.id === viajeId);

  if (!propio || propio.entra === false) {
    throw new ConflictError("El viaje elegido ya no tiene lugar disponible para esta solicitud");
  }

  return viaje.id;
}

// Crea el viaje que nace con la seña: privado y exclusivo, o compartido y
// abierto a sumar otras solicitudes después. Si se pasó vehículo y
// conductor, valida disponibilidad antes de asignarlos.
async function crearViajeParaSolicitud(
  tx: Prisma.TransactionClient,
  input: CamposViajeInput,
  solicitud: Solicitud,
): Promise<string> {
  const fechaViaje = input.fechaViaje ?? solicitud.fechaTentativa;

  if (input.vehiculoId && input.conductorId) {
    // Acá todavía no hay una fila de Viaje ni de AsignacionVehiculo que
    // bloquear: dos señas concurrentes eligiendo el mismo vehículo o
    // conductor para esa fecha, cada una creando su propio viaje nuevo,
    // podrían pasar la verificación antes de que ninguna hubiera
    // confirmado. Un lock advisory por (recurso, fecha) serializa esos
    // casos sin depender de una fila que todavía no existe; se libera solo
    // al terminar la transacción.
    const claveFecha = fechaViaje.toISOString().slice(0, 10);
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`vehiculo:${input.vehiculoId}`}), hashtext(${claveFecha}))`;
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`conductor:${input.conductorId}`}), hashtext(${claveFecha}))`;

    const { vehiculoIds, conductorIds } = await viajeService.getAsignacionesEnFecha(
      fechaViaje,
      tx,
    );

    if (vehiculoIds.has(input.vehiculoId)) {
      throw new ConflictError(
        "El vehículo elegido ya está asignado a otro viaje programado esa fecha",
      );
    }
    if (conductorIds.has(input.conductorId)) {
      throw new ConflictError(
        "El guía elegido ya está asignado a otro viaje programado esa fecha",
      );
    }
  }

  const viaje = await tx.viaje.create({
    data: {
      servicioId: solicitud.servicioId,
      fecha: fechaViaje,
      modalidad: solicitud.modalidad!,
      estado: "PROGRAMADO",
    },
  });

  if (input.vehiculoId && input.conductorId) {
    await tx.asignacionVehiculo.create({
      data: { viajeId: viaje.id, vehiculoId: input.vehiculoId, conductorId: input.conductorId },
    });
  }

  return viaje.id;
}

type CamposViajeInput = Pick<
  SenarSolicitudInput,
  "viajeId" | "vehiculoId" | "conductorId" | "fechaViaje"
>;

interface PrimerPago {
  tipo: TipoPago;
  monto: number;
  fecha: Date;
  destino: EstadoSolicitud;
  /** Valida contra la solicitud releída dentro de la transacción. */
  validar: (tx: Prisma.TransactionClient, solicitud: Solicitud) => Promise<void>;
}

// El primer pago de una solicitud cotizada (seña o pago total) es el que hace
// nacer el viaje: privado y exclusivo, o compartido (nuevo o existente).
// Ambos caminos comparten la misma lógica de viaje y asignación.
async function registrarPrimerPago(
  id: string,
  input: CamposViajeInput,
  pago: PrimerPago,
  usuarioId: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    // Lock de la fila: dos registros concurrentes sobre la misma solicitud
    // (dos pestañas) no pueden crear dos viajes ni dos pagos.
    await tx.$queryRaw`SELECT id FROM solicitud WHERE id = ${id} FOR UPDATE`;

    const solicitudTx = await tx.solicitud.findUnique({ where: { id } });
    if (!solicitudTx) {
      throw new NotFoundError("Solicitud no encontrada");
    }

    await pago.validar(tx, solicitudTx);

    if (input.viajeId && solicitudTx.modalidad === "PRIVADA") {
      throw new ValidationError(
        "Una solicitud privada no se suma a un viaje existente: se crea uno exclusivo",
        undefined,
        "viajeId",
      );
    }

    const viajeId = input.viajeId
      ? await sumarseAViajeExistente(tx, input.viajeId, solicitudTx)
      : await crearViajeParaSolicitud(tx, input, solicitudTx);

    await tx.solicitud.update({ where: { id }, data: { viajeId } });

    await tx.pago.create({
      data: {
        solicitudId: id,
        tipo: pago.tipo,
        monto: pago.monto,
        fecha: pago.fecha,
        registradoPorId: usuarioId,
      },
    });

    await cambiarEstado(tx, solicitudTx, pago.destino, usuarioId);
  });
}

export async function senarSolicitud(
  id: string,
  input: SenarSolicitudInput,
  usuarioId: string,
): Promise<SolicitudDetalle> {
  await getSolicitudOrThrow(id);

  await registrarPrimerPago(
    id,
    input,
    {
      tipo: "SENIA",
      monto: input.montoSenia,
      fecha: input.fechaPago,
      destino: "SENIADA",
      validar: async (_tx, solicitud) => {
        if (solicitud.estado !== "COTIZADA") {
          throw new ConflictError(`No se puede señar una solicitud en estado ${solicitud.estado}`);
        }
        if (input.montoSenia > solicitud.montoCotizado!.toNumber()) {
          throw new ValidationError(
            "El monto de la seña no puede superar el monto cotizado",
            undefined,
            "montoSenia",
          );
        }
      },
    },
    usuarioId,
  );

  return getSolicitudById(id);
}

// Día calendario (YYYY-MM-DD) de una columna @db.Date: Prisma la devuelve
// como medianoche UTC.
function diaDeFechaDb(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

// Día calendario local en que la solicitud pasó a COTIZADA. Las transiciones
// son de avance único, así que hay a lo sumo una fila con ese estado.
async function getFechaCotizacion(
  tx: Prisma.TransactionClient,
  solicitudId: string,
): Promise<string | null> {
  const entrada = await tx.historialEstadoSolicitud.findFirst({
    where: { solicitudId, estado: "COTIZADA" },
    orderBy: { createdAt: "desc" },
  });
  return entrada ? fechaLocal(entrada.createdAt) : null;
}

// Cotizada → Confirmada sin pasar por Señada: el turista paga el total de
// una vez. Crea o asigna el viaje igual que la seña.
export async function registrarPagoTotal(
  id: string,
  input: PagoTotalSolicitudInput,
  usuarioId: string,
): Promise<SolicitudDetalle> {
  await getSolicitudOrThrow(id);

  await registrarPrimerPago(
    id,
    input,
    {
      tipo: "PAGO_TOTAL",
      monto: input.monto,
      fecha: input.fechaPago,
      destino: "CONFIRMADA",
      validar: async (tx, solicitud) => {
        if (solicitud.estado !== "COTIZADA") {
          throw new ValidationError(
            `Solo se puede registrar el pago total de una solicitud cotizada (está ${solicitud.estado})`,
          );
        }
        const montoCotizado = solicitud.montoCotizado!.toNumber();
        if (!mismoMonto(input.monto, montoCotizado)) {
          throw new ValidationError(
            `El monto del pago total tiene que ser igual al monto cotizado (${montoCotizado.toFixed(2)})`,
            undefined,
            "monto",
          );
        }
        const fechaCotizacion = await getFechaCotizacion(tx, solicitud.id);
        if (fechaCotizacion && diaDeFechaDb(input.fechaPago) < fechaCotizacion) {
          throw new ValidationError(MENSAJE_FECHA_ANTERIOR_COTIZACION, undefined, "fechaPago");
        }
      },
    },
    usuarioId,
  );

  return getSolicitudById(id);
}

// La baja no toca estado ni historial: es una corrección menor sobre una
// solicitud ya señada o confirmada, cuando el viaje ya está comprometido y
// reemplazar la solicitud entera (la vía de PENDIENTE/COTIZADA) no aplica.
export async function darDeBajaPasajero(
  solicitudId: string,
  pasajeroId: string,
): Promise<SolicitudDetalle> {
  const solicitud = await getSolicitudOrThrow(solicitudId);

  if (solicitud.estado !== "SENIADA" && solicitud.estado !== "CONFIRMADA") {
    throw new ConflictError(
      `No se puede dar de baja un pasajero de una solicitud en estado ${solicitud.estado}`,
    );
  }

  await prisma.$transaction(async (tx) => {
    // Sin este lock, dos bajas concurrentes sobre pasajeros distintos de la
    // misma solicitud (dos pestañas, por ejemplo) contarían los mismos
    // activos antes de que ninguna confirmara, y ambas pasarían la
    // verificación del único pasajero aunque juntas dejen la solicitud sin
    // nadie viajando. FOR UPDATE serializa: la segunda espera a que la
    // primera confirme y recién ahí cuenta los activos ya actualizados.
    await tx.$queryRaw`SELECT id FROM solicitud WHERE id = ${solicitudId} FOR UPDATE`;

    const pasajero = await tx.pasajero.findUnique({ where: { id: pasajeroId } });

    if (!pasajero || pasajero.solicitudId !== solicitudId) {
      throw new NotFoundError("El pasajero no pertenece a esta solicitud");
    }
    if (!pasajero.viaja) {
      throw new ConflictError("El pasajero ya está dado de baja");
    }

    const activos = await tx.pasajero.count({ where: { solicitudId, viaja: true } });
    if (activos <= 1) {
      throw new ConflictError("No se puede dar de baja al único pasajero que viaja");
    }

    await tx.pasajero.update({ where: { id: pasajeroId }, data: { viaja: false } });
    await tx.solicitud.update({
      where: { id: solicitudId },
      data: { cantidadPasajeros: activos - 1 },
    });
  });

  return getSolicitudById(solicitudId);
}

export async function confirmarSolicitud(
  id: string,
  input: ConfirmarSolicitudInput,
  usuarioId: string,
): Promise<SolicitudDetalle> {
  const solicitud = await getSolicitudOrThrow(id);

  if (solicitud.estado !== "SENIADA") {
    throw new ConflictError(`No se puede confirmar una solicitud en estado ${solicitud.estado}`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM solicitud WHERE id = ${id} FOR UPDATE`;

    const solicitudTx = await tx.solicitud.findUnique({ where: { id } });
    if (!solicitudTx) {
      throw new NotFoundError("Solicitud no encontrada");
    }
    if (solicitudTx.estado !== "SENIADA") {
      throw new ConflictError(
        `No se puede confirmar una solicitud en estado ${solicitudTx.estado}`,
      );
    }

    const pagosExistentes = await tx.pago.findMany({ where: { solicitudId: id } });
    const saldoPendiente = calcularSaldoPendiente(
      solicitudTx.montoCotizado!.toNumber(),
      pagosExistentes.map((pago) => pago.monto.toNumber()),
    );

    // El saldo se paga completo y de una sola vez: cualquier otro monto se
    // rechaza, no hay pagos parciales.
    if (!mismoMonto(input.montoSaldo, saldoPendiente)) {
      throw new ValidationError(
        `El monto del saldo tiene que ser igual al saldo pendiente (${saldoPendiente.toFixed(2)})`,
        undefined,
        "montoSaldo",
      );
    }

    const senia = pagosExistentes.find((pago) => pago.tipo === "SENIA");
    if (senia && diaDeFechaDb(input.fechaPago) < diaDeFechaDb(senia.fecha)) {
      throw new ValidationError(MENSAJE_FECHA_ANTERIOR_SENIA, undefined, "fechaPago");
    }

    await tx.pago.create({
      data: {
        solicitudId: id,
        tipo: "SALDO",
        monto: input.montoSaldo,
        fecha: input.fechaPago,
        registradoPorId: usuarioId,
      },
    });

    await cambiarEstado(tx, solicitudTx, "CONFIRMADA", usuarioId);
  });

  return getSolicitudById(id);
}
