import type { EstadoTurno, Turno } from '../types'
import { apiFetch, apiJson } from './client'

export interface FiltrosTurnos {
  estado?: EstadoTurno
  sin_remito?: boolean
}

export function listarTurnos(filtros: FiltrosTurnos = {}) {
  const parametros = new URLSearchParams()
  if (filtros.estado) parametros.set('estado', filtros.estado)
  if (filtros.sin_remito) parametros.set('sin_remito', 'true')

  const consulta = parametros.toString()
  return apiFetch<Turno[]>(`/turnos${consulta ? `?${consulta}` : ''}`)
}

export interface TurnoNuevo {
  fecha_estimada: string
  producto_id: number
  proveedor_id?: number
}

export function crearTurno(turno: TurnoNuevo) {
  return apiJson<Turno>('/turnos', turno)
}

export function cancelarTurno(id: number) {
  return apiFetch<Turno>(`/turnos/${id}/cancelar`, { method: 'POST' })
}