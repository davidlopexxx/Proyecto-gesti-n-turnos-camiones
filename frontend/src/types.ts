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

export interface Camion {
  id: number
  patente: string
}

export interface Chofer {
  id: number
  nombre: string
  dni: string
  telefono: string | null
}

export interface Producto {
  id: number
  codigo: string
  nombre: string
  tipo: string | null
  requiere_prueba_fisica: boolean
}

export interface RemitoItem {
  id: number
  producto_id: number
  cantidad: number
  unidad: string
  numero_lote: string | null
  producto: Producto | null
}

export type EstadoValidacion = 'pendiente' | 'aprobado' | 'rechazado'

export interface Validacion {
  id: number
  usuario_id: number | null
  estado: EstadoValidacion
  motivo_rechazo: string | null
  resultado_prueba_fisica: string | null
  fecha_inicio: string
  fecha_resolucion: string | null
}

export interface Remito {
  id: number
  turno_id: number | null
  tipo: string
  numero_remito: string
  fecha: string
  numero_precinto: string | null
  deposito_id: number | null
  estado_general: EstadoRemito
  ingresado_en: string | null
  descargado_en: string | null
  egresado_en: string | null
  camion: Camion | null
  chofer: Chofer | null
  items: RemitoItem[]
  validaciones: Validacion[]
}

export type TipoRemito = 'entrada' | 'salida'

export type EstadoRemito =
  | 'en_estudio_calidad'
  | 'aprobado_calidad'
  | 'esperando_lugar'
  | 'listo_para_ingreso'
  | 'ingresado'
  | 'descargado'
  | 'rechazado'
  | 'preparado'
  | 'egresado'

  
export type TipoDeposito = 'insumos' | 'expedicion'

export interface Deposito {
  id: number
  nombre: string
  tipo: TipoDeposito
  lugar_disponible: boolean
}

export interface StockItem {
  producto_id: number
  producto_codigo: string
  producto_nombre: string
  deposito_id: number
  deposito_nombre: string
  cantidad: number
}

export interface DocumentoRemito {
  id: number
  remito_id: number
  nombre_archivo: string
  content_type: string
  tamano: number
  descripcion: string | null
  subido_por: number | null
  creado_en: string
}

export interface EventoHistorial {
  id: number
  remito_id: number
  usuario_id: number | null
  estado_anterior: EstadoRemito | null
  estado_nuevo: EstadoRemito
  detalle: string | null
  creado_en: string
}

export type TipoMovimiento = 'entrada' | 'salida'

export interface Movimiento {
  id: number
  remito_id: number | null
  producto_id: number
  deposito_id: number
  tipo: TipoMovimiento
  cantidad: number
  fecha: string
  usuario_id: number | null
  motivo: string | null
}

export interface Proveedor {
  id: number
  nombre: string
  cuit: string
}

export type EstadoTurno = 'pendiente' | 'confirmado' | 'cancelado'

export interface Turno {
  id: number
  fecha_estimada: string
  producto_id: number
  proveedor_id: number | null
  creado_por: number
  estado: EstadoTurno
  creado_en: string
  producto: Producto | null
  proveedor: Proveedor | null
}

export interface ResumenReporte {
  remitos_por_estado: Record<string, number>
  total_entradas: number
  total_salidas: number
  camiones_esperando: number
  camiones_sin_lugar: number
  tiempo_promedio_calidad_min: number | null
  tiempo_promedio_llegada_a_ingreso_min: number | null
  tiempo_promedio_ingreso_a_descarga_min: number | null
  validaciones_resueltas: number
  tasa_rechazo_pct: number | null
  rechazos_por_proveedor: Record<string, number>
  motivos_rechazo: Record<string, number>
}

export interface FilaConciliacion {
  producto_id: number
  producto_codigo: string
  producto_nombre: string
  recibido: number
  despachado: number
  diferencia: number
}