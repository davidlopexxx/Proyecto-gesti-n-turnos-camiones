import type { Movimiento, Page, StockItem, TipoMovimiento } from '../types'
import { apiFetch, apiJson } from './client'

export function listarStock() {
  return apiFetch<StockItem[]>('/stock')
}

export function listarMovimientos() {
  return apiFetch<Page<Movimiento>>('/stock/movimientos')
}

export interface AjusteNuevo {
  producto_id: number
  deposito_id: number
  tipo: TipoMovimiento
  cantidad: number
  motivo: string
}

export function registrarAjuste(ajuste: AjusteNuevo) {
  return apiJson<Movimiento>('/stock/movimientos', ajuste)
}