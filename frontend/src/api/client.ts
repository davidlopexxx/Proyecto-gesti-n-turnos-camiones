import { useAuth } from '../store/auth'

const API_URL = import.meta.env.VITE_API_URL

export class ErrorApi extends Error {
  status: number

  constructor(status: number, mensaje: string) {
    super(mensaje)
    this.status = status
  }
}

async function leerMensaje(respuesta: Response): Promise<string> {
  try {
    const cuerpo: { detail?: unknown } = await respuesta.json()
    if (typeof cuerpo.detail === 'string') return cuerpo.detail
    if (Array.isArray(cuerpo.detail)) {
      return cuerpo.detail.map((e: { msg: string }) => e.msg).join('. ')
    }
  } catch {
    // La respuesta no era JSON: se usa el mensaje genérico de abajo.
  }
  return `Error ${respuesta.status}`
}

async function pedir(
  ruta: string,
  opciones: RequestInit = {},
): Promise<Response> {
  const { token, cerrarSesion } = useAuth.getState()

  const headers = new Headers(opciones.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let respuesta: Response
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers })
  } catch {
    throw new ErrorApi(
      0,
      'No se pudo conectar con el servidor. Si estaba dormido, esperá un minuto y volvé a intentar.',
    )
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) cerrarSesion()
    throw new ErrorApi(respuesta.status, await leerMensaje(respuesta))
  }
  return respuesta
}

export async function apiFetch<T>(
  ruta: string,
  opciones: RequestInit = {},
): Promise<T> {
  const respuesta = await pedir(ruta, opciones)
  if (respuesta.status === 204) return undefined as T
  return respuesta.json() as Promise<T>
}

export async function apiBlob(ruta: string): Promise<Blob> {
  const respuesta = await pedir(ruta)
  return respuesta.blob()
}

export function apiJson<T>(
  ruta: string,
  cuerpo: unknown,
  metodo: 'POST' | 'PUT' | 'PATCH' = 'POST',
) {
  return apiFetch<T>(ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
}