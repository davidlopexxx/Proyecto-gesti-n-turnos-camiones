import type { EventoHistorial, Page, Remito } from '../types'
import { apiFetch, apiJson } from './client'

export interface FiltrosRemitos {
  tipo?: string
  estado_general?: string
  patente?: string
}

export function listarRemitos(filtros: FiltrosRemitos = {}) {
  const parametros = new URLSearchParams()
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor) parametros.set(clave, valor)
  }

  const consulta = parametros.toString()
  return apiFetch<Page<Remito>>(`/remitos${consulta ? `?${consulta}` : ''}`)
}

export function obtenerRemito(id: number) {
  return apiFetch<Remito>(`/remitos/${id}`)
}

export interface DecisionCalidad {
  estado: 'aprobado' | 'rechazado'
  motivo_rechazo?: string
  resultado_prueba_fisica?: 'aprobado' | 'rechazado'
}

export function resolverValidacion(id: number, decision: DecisionCalidad) {
  return apiJson<Remito>(`/remitos/${id}/validacion`, decision)
}

export function asignarDeposito(id: number, depositoId: number) {
  return apiJson<Remito>(`/remitos/${id}/asignar-deposito`, {
    deposito_id: depositoId,
  })
}

export function marcarEspera(id: number, detalle?: string) {
  return apiJson<Remito>(`/remitos/${id}/marcar-espera`, { detalle })
}

export function confirmarDescarga(id: number) {
  return apiFetch<Remito>(`/remitos/${id}/confirmar-descarga`, {
    method: 'POST',
  })
}

export function autorizarIngreso(id: number) {
  return apiFetch<Remito>(`/remitos/${id}/autorizar-ingreso`, {
    method: 'POST',
  })
}

export function registrarEgreso(id: number, numeroPrecinto: string) {
  return apiJson<Remito>(`/remitos/${id}/egreso`, {
    numero_precinto: numeroPrecinto,
  })
}

export interface ItemSalidaNuevo {
  producto_id: number
  cantidad: number
}

export interface SalidaNueva {
  numero_precinto: string
  deposito_id: number
  patente: string
  chofer_dni: string
  chofer_nombre: string
  items: ItemSalidaNuevo[]
}

export function crearSalida(salida: SalidaNueva) {
  return apiJson<Remito>('/remitos/salida', salida)
}

export interface ItemEntradaNuevo {
  producto_id: number
  cantidad: number
  unidad: string
  numero_lote: string
}

export interface EntradaNueva {
  turno_id?: number
  numero_remito: string
  patente: string
  chofer_dni: string
  chofer_nombre: string
  chofer_telefono?: string
  items: ItemEntradaNuevo[]
}

export function crearEntrada(entrada: EntradaNueva) {
  return apiJson<Remito>('/remitos/entrada', entrada)
}

export function listarHistorial(id: number) {
  return apiFetch<EventoHistorial[]>(`/remitos/${id}/historial`)
}