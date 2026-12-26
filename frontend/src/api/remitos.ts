import type { Page, Remito } from '../types'
import { apiFetch } from './client'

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