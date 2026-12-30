import type { Deposito, TipoDeposito } from '../types'
import { apiFetch } from './client'

export function listarDepositos(tipo?: TipoDeposito) {
  const consulta = tipo ? `?tipo=${tipo}` : ''
  return apiFetch<Deposito[]>(`/depositos${consulta}`)
}