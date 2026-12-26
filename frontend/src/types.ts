// Tipos que reflejan lo que devuelve la API (ver backend/app/schemas.py).

export type Rol =
  | 'guardia'
  | 'calidad'
  | 'deposito_insumos'
  | 'analista_insumos'
  | 'deposito_expedicion'

export interface Usuario {
  id: number
  nombre: string
  email: string
  rol: Rol
}

export interface LoginRespuesta {
  access_token: string
  token_type: string
  usuario: Usuario
}

export interface Page<T> {
  total: number
  items: T[]
}