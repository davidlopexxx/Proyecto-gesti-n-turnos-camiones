import type { DocumentoRemito } from '../types'
import { apiBlob, apiFetch } from './client'

export function listarDocumentos(remitoId: number) {
  return apiFetch<DocumentoRemito[]>(`/remitos/${remitoId}/documentos`)
}

export function descargarDocumento(remitoId: number, documentoId: number) {
  return apiBlob(`/remitos/${remitoId}/documentos/${documentoId}/archivo`)
}

export function subirDocumento(
  remitoId: number,
  archivo: File,
  descripcion: string,
) {
  const formulario = new FormData()
  formulario.append('archivo', archivo)
  if (descripcion) formulario.append('descripcion', descripcion)

  return apiFetch<DocumentoRemito>(`/remitos/${remitoId}/documentos`, {
    method: 'POST',
    body: formulario,
  })
}