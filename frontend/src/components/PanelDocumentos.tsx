import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'

import {
  descargarDocumento,
  listarDocumentos,
  subirDocumento,
} from '../api/documentos'
import { ESTILO_CAMPO } from '../estilos'
import { formatearFecha, formatearTamano } from '../formato'
import { useAuth } from '../store/auth'
import type { DocumentoRemito } from '../types'
import Campo from './Campo'

interface Props {
  remitoId: number
}

interface Vista {
  url: string
  tipo: string
  nombre: string
}

export default function PanelDocumentos({ remitoId }: Props) {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const queryClient = useQueryClient()

  const [archivo, setArchivo] = useState<File | null>(null)
  const [descripcion, setDescripcion] = useState('')
  const [reinicio, setReinicio] = useState(0)
  const [vista, setVista] = useState<Vista | null>(null)
  const [errorVista, setErrorVista] = useState('')

  const documentos = useQuery({
    queryKey: ['documentos', remitoId],
    queryFn: () => listarDocumentos(remitoId),
  })

  const subir = useMutation({
    mutationFn: (datos: { archivo: File; descripcion: string }) =>
      subirDocumento(remitoId, datos.archivo, datos.descripcion),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentos', remitoId] })
      setArchivo(null)
      setDescripcion('')
      setReinicio((numero) => numero + 1)
    },
  })

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!archivo) return
    subir.mutate({ archivo, descripcion: descripcion.trim() })
  }

  function cerrarVista() {
    if (vista) URL.revokeObjectURL(vista.url)
    setVista(null)
  }

  async function ver(documento: DocumentoRemito) {
    setErrorVista('')
    try {
      const contenido = await descargarDocumento(remitoId, documento.id)
      cerrarVista()
      setVista({
        url: URL.createObjectURL(contenido),
        tipo: documento.content_type,
        nombre: documento.nombre_archivo,
      })
    } catch (error) {
      setErrorVista(
        error instanceof Error ? error.message : 'No se pudo abrir el documento',
      )
    }
  }

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-3 text-lg font-bold text-slate-800">Documentos</h2>

      {documentos.isPending && (
        <p className="text-sm text-slate-500">Cargando documentos...</p>
      )}
      {documentos.isError && (
        <p role="alert" className="text-sm text-red-600">
          {documentos.error.message}
        </p>
      )}
      {documentos.data &&
        (documentos.data.length === 0 ? (
          <p className="text-sm text-slate-500">No hay documentos cargados.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {documentos.data.map((documento) => (
              <li
                key={documento.id}
                className="flex items-center justify-between gap-4 py-2"
              >
                <div>
                  <p className="font-medium text-slate-800">
                    {documento.nombre_archivo}
                  </p>
                  <p className="text-slate-500">
                    {documento.descripcion ? `${documento.descripcion} · ` : ''}
                    {formatearTamano(documento.tamano)} ·{' '}
                    {formatearFecha(documento.creado_en)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => ver(documento)}
                  className="rounded border border-slate-300 px-3 py-1 text-slate-700"
                >
                  Ver
                </button>
              </li>
            ))}
          </ul>
        ))}

      {errorVista && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {errorVista}
        </p>
      )}

      {vista && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-800">{vista.nombre}</p>
            <button
              type="button"
              onClick={cerrarVista}
              className="text-sm text-blue-700 hover:underline"
            >
              Cerrar
            </button>
          </div>
          {vista.tipo === 'application/pdf' ? (
            <iframe
              src={vista.url}
              title={vista.nombre}
              className="h-[32rem] w-full rounded border border-slate-200"
            />
          ) : (
            <img
              src={vista.url}
              alt={vista.nombre}
              className="max-h-[32rem] rounded border border-slate-200"
            />
          )}
        </div>
      )}

      {rol === 'guardia' && (
        <form
          onSubmit={enviar}
          className="mt-6 space-y-3 border-t border-slate-200 pt-4"
        >
          <h3 className="text-sm font-bold text-slate-700">Subir documento</h3>
          <Campo etiqueta="Archivo (JPG, PNG, WEBP o PDF, hasta 5 MB)">
            <input
              key={reinicio}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
              className={ESTILO_CAMPO}
            />
          </Campo>
          <Campo etiqueta="Descripción (opcional)">
            <input
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              maxLength={200}
              className={ESTILO_CAMPO}
            />
          </Campo>
          {subir.isError && (
            <p role="alert" className="text-sm text-red-600">
              {subir.error.message}
            </p>
          )}
          <button
            type="submit"
            disabled={!archivo || subir.isPending}
            className="rounded bg-blue-700 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {subir.isPending ? 'Subiendo...' : 'Subir documento'}
          </button>
        </form>
      )}
    </section>
  )
}