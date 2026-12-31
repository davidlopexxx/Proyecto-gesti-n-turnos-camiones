import type { FilaConciliacion, ResumenReporte } from '../types'
import { apiFetch } from './client'

export function obtenerResumen() {
  return apiFetch<ResumenReporte>('/reportes/resumen')
}

export function obtenerConciliacion() {
  return apiFetch<FilaConciliacion[]>('/reportes/conciliacion')
}