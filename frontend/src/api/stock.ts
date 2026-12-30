import type { StockItem } from '../types'
import { apiFetch } from './client'

export function listarStock() {
  return apiFetch<StockItem[]>('/stock')
}