// DATOS SIMULADOS - reemplazar por consultas reales a Prisma cuando se
// apruebe el diseño. El formato de cada respuesta es el que tendría la
// versión real, para que el frontend no necesite cambios al conectar la
// lógica verdadera. Los nombres de servicios, vehículos y conductores que
// aparecen en los rankings sí se consultan contra la base (para no inventar
// catálogo), pero las métricas asociadas (solicitudes, pasajeros, ingresos,
// ocupación) están fabricadas.
import { OrigenSolicitud } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { RangoFechasQuery } from "./reporte.schema";

const NOMBRES_MES = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
];

// Mismo criterio de estacionalidad que ya usa prisma/seed.ts para las
// solicitudes de la demo: enero y julio (vacaciones de verano e invierno)
// son los meses pico en Jujuy.
const PESO_MES_TENTATIVO = [7, 3, 2, 2, 3, 4, 8, 3, 2, 2, 2, 2];

// Mismos supuestos económicos que el seed, para que los montos simulados
// sean creíbles y coherentes con el resto de la demo.
const PRECIO_BASE_POR_PASAJERO = 15000;
const INFLACION_MENSUAL = 0.04;
const TAMANO_PROMEDIO_GRUPO = 2.8;

interface MesSimulado {
  mes: string;
  label: string;
  indice: number;
  pesoEstacional: number;
}

function ultimos12Meses(): MesSimulado[] {
  const hoy = new Date();
  const meses: MesSimulado[] = [];

  for (let i = 11; i >= 0; i--) {
    const fecha = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - i, 1));
    const mesIndex = fecha.getUTCMonth();
    meses.push({
      mes: `${fecha.getUTCFullYear()}-${String(mesIndex + 1).padStart(2, "0")}`,
      label: `${NOMBRES_MES[mesIndex]} ${fecha.getUTCFullYear()}`,
      indice: 11 - i,
      pesoEstacional: PESO_MES_TENTATIVO[mesIndex],
    });
  }

  return meses;
}

function redondear(valor: number, decimales = 0): number {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}

interface EstadosMes {
  pendientes: number;
  cotizadas: number;
  seniadas: number;
  confirmadas: number;
  canceladas: number;
  total: number;
}

// Los meses más recientes todavía no tuvieron tiempo de resolverse: reparte
// más solicitudes en pendiente/cotizada/señada a medida que el mes es más
// reciente, y más en confirmada/cancelada cuanto más viejo es.
function distribuirEstados(total: number, indice: number): EstadosMes {
  const recencia = indice / 11;
  const pendientePct = 0.03 + 0.1 * recencia;
  const cotizadaPct = 0.08 + 0.12 * recencia;
  const seniadaPct = 0.1 + 0.1 * recencia;
  const restante = 1 - pendientePct - cotizadaPct - seniadaPct;

  const pendientes = Math.round(total * pendientePct);
  const cotizadas = Math.round(total * cotizadaPct);
  const seniadas = Math.round(total * seniadaPct);
  const canceladas = Math.round(total * restante * 0.15);
  const confirmadas = total - pendientes - cotizadas - seniadas - canceladas;

  return { pendientes, cotizadas, seniadas, confirmadas, canceladas, total };
}

interface SerieMensual extends MesSimulado {
  solicitudes: number;
  pasajeros: number;
  estados: EstadosMes;
}

function generarSerieMensual(): SerieMensual[] {
  return ultimos12Meses().map((mes) => {
    const solicitudes = Math.round(mes.pesoEstacional * 7);
    const pasajeros = Math.round(solicitudes * TAMANO_PROMEDIO_GRUPO);
    const estados = distribuirEstados(solicitudes, mes.indice);

    return { ...mes, solicitudes, pasajeros, estados };
  });
}

export interface EmbudoMes {
  mes: string;
  label: string;
  pendientes: number;
  cotizadas: number;
  seniadas: number;
  confirmadas: number;
  canceladas: number;
  total: number;
}

export interface EmbudoConversionResponse {
  meses: EmbudoMes[];
  tasaConversion: number;
  tasaCaidaPostCotizacion: number;
  tiempoPromedioRespuestaHoras: number;
}

export async function getEmbudoConversion(
  _query: RangoFechasQuery,
): Promise<EmbudoConversionResponse> {
  const serie = generarSerieMensual();

  const totales = serie.reduce(
    (acc, mes) => ({
      total: acc.total + mes.estados.total,
      confirmadas: acc.confirmadas + mes.estados.confirmadas,
      canceladas: acc.canceladas + mes.estados.canceladas,
      cotizadasEnAdelante:
        acc.cotizadasEnAdelante +
        mes.estados.cotizadas +
        mes.estados.seniadas +
        mes.estados.confirmadas,
    }),
    { total: 0, confirmadas: 0, canceladas: 0, cotizadasEnAdelante: 0 },
  );

  // Se asume que el 70% de las canceladas ya habían sido cotizadas: son las
  // que efectivamente "cayeron" después de recibir un precio.
  const canceladasPostCotizacion = Math.round(totales.canceladas * 0.7);
  const baseCaida = totales.cotizadasEnAdelante + canceladasPostCotizacion;

  return {
    meses: serie.map((mes) => ({
      mes: mes.mes,
      label: mes.label,
      pendientes: mes.estados.pendientes,
      cotizadas: mes.estados.cotizadas,
      seniadas: mes.estados.seniadas,
      confirmadas: mes.estados.confirmadas,
      canceladas: mes.estados.canceladas,
      total: mes.estados.total,
    })),
    tasaConversion: redondear((totales.confirmadas / totales.total) * 100, 1),
    tasaCaidaPostCotizacion: redondear((canceladasPostCotizacion / baseCaida) * 100, 1),
    tiempoPromedioRespuestaHoras: 6.4,
  };
}

export interface IngresoMes {
  mes: string;
  label: string;
  montoCotizado: number;
  montoSeniado: number;
  montoCobrado: number;
}

export interface IngresosResponse {
  meses: IngresoMes[];
  saldoPendienteTotal: number;
  ticketPromedioPorPasajero: number;
  ticketPromedioPorExcursion: number;
}

const NOMBRES_SERVICIO_EJEMPLO = [
  "Quebrada de Humahuaca al completo",
  "Salinas Grandes",
  "Pueblos de la Quebrada",
  "Iruya, el pueblo escondido",
  "Termas de Reyes y Yala",
  "Yungas y Parque Nacional Calilegua",
  "El Hornocal, la Serranía de los Catorce Colores",
  "Laguna de los Pozuelos",
];

async function getServiciosParaRanking(cantidad: number): Promise<{ id: string; nombre: string }[]> {
  const servicios = await prisma.servicio.findMany({
    where: { activo: true },
    select: { id: true, nombre: true },
    orderBy: { nombre: "asc" },
    take: cantidad,
  });

  if (servicios.length > 0) {
    return servicios;
  }

  // Solo si el catálogo está vacío (por ejemplo, una base recién creada):
  // nombres de ejemplo creíbles para no dejar el reporte sin datos.
  return NOMBRES_SERVICIO_EJEMPLO.slice(0, cantidad).map((nombre, index) => ({
    id: `simulado-servicio-${index + 1}`,
    nombre,
  }));
}

export async function getIngresos(_query: RangoFechasQuery): Promise<IngresosResponse> {
  const serie = generarSerieMensual();

  const meses: IngresoMes[] = serie.map((mes, index) => {
    const inflacion = (1 + INFLACION_MENSUAL) ** index;
    const cotizadasEquivalentes =
      mes.estados.cotizadas +
      mes.estados.seniadas +
      mes.estados.confirmadas +
      Math.round(mes.estados.canceladas * 0.7);

    const montoCotizado = Math.round(
      cotizadasEquivalentes * PRECIO_BASE_POR_PASAJERO * TAMANO_PROMEDIO_GRUPO * inflacion,
    );
    const montoSeniado = Math.round(montoCotizado * 0.42);

    return { mes: mes.mes, label: mes.label, montoCotizado, montoSeniado, montoCobrado: 0 };
  });

  // El cobro de un mes mezcla la seña de ese mes con el saldo de solicitudes
  // señadas el mes anterior, que recién se termina de cobrar más adelante.
  meses.forEach((mes, index) => {
    const seniadoAnterior = index > 0 ? meses[index - 1].montoSeniado : mes.montoSeniado;
    mes.montoCobrado = Math.round(mes.montoSeniado * 0.6 + seniadoAnterior * 0.4);
  });

  const totalCotizado = meses.reduce((acc, mes) => acc + mes.montoCotizado, 0);
  const ticketPromedioPorPasajero = Math.round(
    PRECIO_BASE_POR_PASAJERO * (1 + INFLACION_MENSUAL) ** 11,
  );

  return {
    meses,
    saldoPendienteTotal: Math.round(totalCotizado * 0.18),
    ticketPromedioPorPasajero,
    ticketPromedioPorExcursion: Math.round(ticketPromedioPorPasajero * TAMANO_PROMEDIO_GRUPO),
  };
}

export interface EstacionalidadMes {
  mes: string;
  label: string;
  solicitudes: number;
  pasajeros: number;
}

export interface DistribucionDiaSemana {
  dia: string;
  solicitudes: number;
}

export interface EstacionalidadResponse {
  meses: EstacionalidadMes[];
  anticipacionPromedioDias: number;
  distribucionPorDiaSemana: DistribucionDiaSemana[];
}

const PESOS_DIA_SEMANA: { dia: string; peso: number }[] = [
  { dia: "Lunes", peso: 0.12 },
  { dia: "Martes", peso: 0.12 },
  { dia: "Miércoles", peso: 0.13 },
  { dia: "Jueves", peso: 0.13 },
  { dia: "Viernes", peso: 0.15 },
  { dia: "Sábado", peso: 0.19 },
  { dia: "Domingo", peso: 0.16 },
];

export async function getEstacionalidad(
  _query: RangoFechasQuery,
): Promise<EstacionalidadResponse> {
  const serie = generarSerieMensual();
  const totalAnual = serie.reduce((acc, mes) => acc + mes.solicitudes, 0);

  const distribucionPorDiaSemana = PESOS_DIA_SEMANA.map(({ dia, peso }) => ({
    dia,
    solicitudes: Math.round(totalAnual * peso),
  }));

  return {
    meses: serie.map((mes) => ({
      mes: mes.mes,
      label: mes.label,
      solicitudes: mes.solicitudes,
      pasajeros: mes.pasajeros,
    })),
    anticipacionPromedioDias: 18.6,
    distribucionPorDiaSemana,
  };
}

export interface RankingServicio {
  servicioId: string;
  nombre: string;
  valor: number;
}

export interface ProductoResponse {
  porSolicitudes: RankingServicio[];
  porPasajeros: RankingServicio[];
  porIngresos: RankingServicio[];
}

export async function getProducto(_query: RangoFechasQuery): Promise<ProductoResponse> {
  const servicios = await getServiciosParaRanking(8);
  const baseSolicitudes = [58, 49, 42, 36, 31, 26, 22, 18];

  const conMetricas = servicios.map((servicio, index) => {
    const solicitudes = baseSolicitudes[index] ?? 15;
    const pasajeros = Math.round(solicitudes * (2.4 + (index % 3) * 0.3));
    const ingresos = Math.round(
      pasajeros * PRECIO_BASE_POR_PASAJERO * (1 + (index % 4) * 0.08),
    );
    return { servicioId: servicio.id, nombre: servicio.nombre, solicitudes, pasajeros, ingresos };
  });

  function ordenarPor(campo: "solicitudes" | "pasajeros" | "ingresos"): RankingServicio[] {
    return [...conMetricas]
      .sort((a, b) => b[campo] - a[campo])
      .map((item) => ({ servicioId: item.servicioId, nombre: item.nombre, valor: item[campo] }));
  }

  return {
    porSolicitudes: ordenarPor("solicitudes"),
    porPasajeros: ordenarPor("pasajeros"),
    porIngresos: ordenarPor("ingresos"),
  };
}

export interface OcupacionGeneral {
  pasajerosTransportados: number;
  capacidadAsignada: number;
  porcentajeOcupacion: number;
}

export interface RankingVehiculo {
  vehiculoId: string;
  dominio: string;
  marcaModelo: string;
  viajesRealizados: number;
  pasajerosTransportados: number;
}

export interface RankingConductor {
  conductorId: string;
  nombre: string;
  serviciosRealizados: number;
}

export interface OperacionResponse {
  ocupacionGeneral: OcupacionGeneral;
  rankingVehiculos: RankingVehiculo[];
  rankingConductores: RankingConductor[];
}

const RANKING_VIAJES_POR_VEHICULO = [34, 29, 25, 21, 18, 15, 12, 10];
const RANKING_SERVICIOS_POR_CONDUCTOR = [31, 27, 24, 20, 17, 14, 11, 9];

export async function getOperacion(_query: RangoFechasQuery): Promise<OperacionResponse> {
  const [vehiculosActivos, vehiculosRanking, conductoresRanking] = await Promise.all([
    prisma.vehiculo.findMany({ where: { activo: true } }),
    prisma.vehiculo.findMany({
      where: { activo: true },
      select: { id: true, dominio: true, marca: true, modelo: true, capacidadPasajeros: true },
      orderBy: { dominio: "asc" },
      take: 8,
    }),
    prisma.conductor.findMany({
      where: { activo: true },
      select: { id: true, nombre: true, apellido: true },
      orderBy: { apellido: "asc" },
      take: 8,
    }),
  ]);

  const capacidadAsignada = vehiculosActivos.reduce(
    (acc, vehiculo) => acc + vehiculo.capacidadPasajeros,
    0,
  );
  const factorOcupacion = 0.74;
  const pasajerosTransportados = Math.round(capacidadAsignada * factorOcupacion);

  const rankingVehiculos: RankingVehiculo[] = vehiculosRanking.map((vehiculo, index) => {
    const viajesRealizados = RANKING_VIAJES_POR_VEHICULO[index] ?? 8;
    const ocupacionUnidad = 0.6 + (index % 3) * 0.1;
    return {
      vehiculoId: vehiculo.id,
      dominio: vehiculo.dominio,
      marcaModelo: `${vehiculo.marca} ${vehiculo.modelo}`,
      viajesRealizados,
      pasajerosTransportados: Math.round(
        viajesRealizados * vehiculo.capacidadPasajeros * ocupacionUnidad,
      ),
    };
  });

  const rankingConductores: RankingConductor[] = conductoresRanking.map((conductor, index) => ({
    conductorId: conductor.id,
    nombre: `${conductor.apellido}, ${conductor.nombre}`,
    serviciosRealizados: RANKING_SERVICIOS_POR_CONDUCTOR[index] ?? 8,
  }));

  return {
    ocupacionGeneral: {
      pasajerosTransportados,
      capacidadAsignada,
      porcentajeOcupacion: redondear((pasajerosTransportados / capacidadAsignada) * 100, 1),
    },
    rankingVehiculos,
    rankingConductores,
  };
}

export interface DistribucionNacionalidad {
  pais: string;
  pasajeros: number;
  porcentaje: number;
}

export interface DistribucionProvincia {
  provincia: string;
  pasajeros: number;
  porcentaje: number;
}

export interface FranjaEtaria {
  franja: string;
  pasajeros: number;
}

export interface DistribucionOrigen {
  origen: OrigenSolicitud;
  solicitudes: number;
  porcentaje: number;
}

export interface PerfilTuristaResponse {
  distribucionNacionalidad: DistribucionNacionalidad[];
  distribucionProvincia: DistribucionProvincia[];
  composicionEtaria: FranjaEtaria[];
  tamanoPromedioGrupo: number;
  distribucionPorOrigen: DistribucionOrigen[];
}

const PESOS_NACIONALIDAD: { pais: string; peso: number }[] = [
  { pais: "Argentina", peso: 0.55 },
  { pais: "Bolivia", peso: 0.08 },
  { pais: "Chile", peso: 0.07 },
  { pais: "Brasil", peso: 0.06 },
  { pais: "Uruguay", peso: 0.04 },
  { pais: "España", peso: 0.08 },
  { pais: "Francia", peso: 0.06 },
  { pais: "Alemania", peso: 0.04 },
  { pais: "Estados Unidos", peso: 0.02 },
];

// Mismo criterio de agrupación y conteo que la nacionalidad, pero solo
// sobre el subconjunto de pasajeros residentes en Argentina: los pesos son
// relativos a ese subconjunto, no al total general.
const PESOS_PROVINCIA_RESIDENCIA: { provincia: string; peso: number }[] = [
  { provincia: "Jujuy", peso: 0.35 },
  { provincia: "Salta", peso: 0.2 },
  { provincia: "Buenos Aires", peso: 0.18 },
  { provincia: "Ciudad Autónoma de Buenos Aires", peso: 0.15 },
  { provincia: "Córdoba", peso: 0.12 },
];

const PESOS_FRANJA_ETARIA: { franja: string; peso: number }[] = [
  { franja: "0-12", peso: 0.06 },
  { franja: "13-17", peso: 0.05 },
  { franja: "18-30", peso: 0.32 },
  { franja: "31-45", peso: 0.28 },
  { franja: "46-60", peso: 0.2 },
  { franja: "60+", peso: 0.09 },
];

const PESOS_ORIGEN: { origen: OrigenSolicitud; peso: number }[] = [
  { origen: "WEB", peso: 0.45 },
  { origen: "WHATSAPP", peso: 0.35 },
  { origen: "TELEFONO", peso: 0.12 },
  { origen: "PRESENCIAL", peso: 0.08 },
];

export async function getPerfilTurista(
  _query: RangoFechasQuery,
): Promise<PerfilTuristaResponse> {
  const serie = generarSerieMensual();
  const totalPasajerosAnual = serie.reduce((acc, mes) => acc + mes.pasajeros, 0);
  const totalSolicitudesAnual = serie.reduce((acc, mes) => acc + mes.solicitudes, 0);

  const distribucionNacionalidad = PESOS_NACIONALIDAD.map(({ pais, peso }) => ({
    pais,
    pasajeros: Math.round(totalPasajerosAnual * peso),
    porcentaje: redondear(peso * 100, 1),
  })).sort((a, b) => b.pasajeros - a.pasajeros);

  const pesoArgentina = PESOS_NACIONALIDAD.find((item) => item.pais === "Argentina")!.peso;
  const pasajerosArgentina = Math.round(totalPasajerosAnual * pesoArgentina);
  const distribucionProvincia = PESOS_PROVINCIA_RESIDENCIA.map(({ provincia, peso }) => ({
    provincia,
    pasajeros: Math.round(pasajerosArgentina * peso),
    porcentaje: redondear(peso * 100, 1),
  })).sort((a, b) => b.pasajeros - a.pasajeros);

  const composicionEtaria = PESOS_FRANJA_ETARIA.map(({ franja, peso }) => ({
    franja,
    pasajeros: Math.round(totalPasajerosAnual * peso),
  }));

  const distribucionPorOrigen = PESOS_ORIGEN.map(({ origen, peso }) => ({
    origen,
    solicitudes: Math.round(totalSolicitudesAnual * peso),
    porcentaje: redondear(peso * 100, 1),
  }));

  return {
    distribucionNacionalidad,
    distribucionProvincia,
    composicionEtaria,
    tamanoPromedioGrupo: TAMANO_PROMEDIO_GRUPO,
    distribucionPorOrigen,
  };
}
