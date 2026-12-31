import type { Deposito, Producto, Proveedor, TipoDeposito } from '../types'
import { apiFetch, apiJson } from './client'

export function listarDepositos(tipo?: TipoDeposito) {
  const consulta = tipo ? `?tipo=${tipo}` : ''
  return apiFetch<Deposito[]>(`/depositos${consulta}`)
}

export function listarProductos() {
  return apiFetch<Producto[]>('/productos')
}

export function listarProveedores() {
  return apiFetch<Proveedor[]>('/proveedores')
}

export function cambiarLugar(id: number, disponible: boolean) {
  return apiJson<Deposito>(
    `/depositos/${id}/lugar`,
    { lugar_disponible: disponible },
    'PUT',
  )
}