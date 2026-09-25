import type { OrigenSolicitud } from "./solicitud";

export interface RangoFechasParams {
  fechaDesde?: string;
  fechaHasta?: string;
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
