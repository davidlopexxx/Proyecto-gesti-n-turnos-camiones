import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { resolverValidacion, type DecisionCalidad } from '../api/remitos'
import { useAuth } from '../store/auth'
import type { Remito } from '../types'

type ResultadoPrueba = '' | 'aprobado' | 'rechazado'

export default function PanelCalidad({ remito }: { remito: Remito }) {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const clienteConsultas = useQueryClient()
  const [motivo, setMotivo] = useState('')
  const [prueba, setPrueba] = useState<ResultadoPrueba>('')

  const resolver = useMutation({
    mutationFn: (decision: DecisionCalidad) =>
      resolverValidacion(remito.id, decision),
    onSuccess: async () => {
      await clienteConsultas.invalidateQueries({
        queryKey: ['remito', remito.id],
      })
      await clienteConsultas.invalidateQueries({ queryKey: ['remitos'] })
    },
  })

  if (rol !== 'calidad' || remito.estado_general !== 'en_estudio_calidad') {
    return null
  }

  const requierePrueba = remito.items.some(
    (item) => item.producto?.requiere_prueba_fisica,
  )
  const resultadoPrueba = prueba === '' ? undefined : prueba

  function aprobar() {
    resolver.mutate({
      estado: 'aprobado',
      resultado_prueba_fisica: resultadoPrueba,
    })
  }

  function rechazar() {
    resolver.mutate({
      estado: 'rechazado',
      motivo_rechazo: motivo.trim(),
      resultado_prueba_fisica: resultadoPrueba,
    })
  }

  return (
    <section className="rounded-lg border-2 border-amber-300 bg-amber-50 p-6">
      <h2 className="mb-1 text-lg font-bold text-slate-800">
        Decisión de Calidad
      </h2>
      <p className="mb-4 text-sm text-slate-600">
        Este remito espera tu resolución. Hasta que lo apruebes, Depósito no
        puede descargarlo.
      </p>

      {requierePrueba && (
        <label className="mb-4 block text-sm font-medium text-slate-700">
          Resultado de la prueba física
          <select
            value={prueba}
            onChange={(evento) =>
              setPrueba(evento.target.value as ResultadoPrueba)
            }
            className="mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">Elegí un resultado</option>
            <option value="aprobado">Aprobada</option>
            <option value="rechazado">Rechazada</option>
          </select>
        </label>
      )}

      <label className="mb-4 block text-sm font-medium text-slate-700">
        Motivo (obligatorio para rechazar)
        <textarea
          value={motivo}
          onChange={(evento) => setMotivo(evento.target.value)}
          rows={2}
          className="mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2"
        />
      </label>

      {resolver.isError && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {resolver.error.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={aprobar}
            disabled={
            resolver.isPending ||
            (requierePrueba && prueba === '') ||
            prueba === 'rechazado'
          }
          className="rounded bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60"
        >
          Aprobar
        </button>
        <button
          type="button"
          onClick={rechazar}
          disabled={resolver.isPending || motivo.trim() === ''}
          className="rounded bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-60"
        >
          Rechazar
        </button>
      </div>
    </section>
  )
}