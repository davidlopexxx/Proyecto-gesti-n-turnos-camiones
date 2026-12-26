import type { EstadoRemito } from './types'

export const NOMBRE_ESTADO: Record<EstadoRemito, string> = {
  en_estudio_calidad: 'En estudio de calidad',
  aprobado_calidad: 'Aprobado por Calidad',
  esperando_lugar: 'Esperando lugar',
  listo_para_ingreso: 'Listo para ingreso',
  ingresado: 'Ingresado',
  descargado: 'Descargado',
  rechazado: 'Rechazado',
  preparado: 'Preparado',
  egresado: 'Egresado',
}

export const COLOR_ESTADO: Record<EstadoRemito, string> = {
  en_estudio_calidad: 'bg-amber-100 text-amber-800',
  aprobado_calidad: 'bg-sky-100 text-sky-800',
  esperando_lugar: 'bg-amber-100 text-amber-800',
  listo_para_ingreso: 'bg-sky-100 text-sky-800',
  ingresado: 'bg-indigo-100 text-indigo-800',
  descargado: 'bg-green-100 text-green-800',
  rechazado: 'bg-red-100 text-red-800',
  preparado: 'bg-sky-100 text-sky-800',
  egresado: 'bg-green-100 text-green-800',
}