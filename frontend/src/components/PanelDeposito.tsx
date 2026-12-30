import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { listarDepositos } from '../api/catalogos'
import {
  asignarDeposito,
  confirmarDescarga,
  marcarEspera,
} from '../api/remitos'
import { useAuth } from '../store/auth'
import type { Remito } from '../types'

export default function PanelDeposito({ remito }: { remito: Remito }) {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const clienteConsultas = useQueryClient()
  const [depositoId, setDepositoId] = useState('')
  const [detalle, setDetalle] = useState('')

  const estadoRemito = remito.estado_general
  const puedeAsignar =
    estadoRemito === 'aprobado_calidad' || estadoRemito === 'esperando_lugar'
  const puedeEsperar = estadoRemito === 'aprobado_calidad'
  const puedeDescargar = estadoRemito === 'ingresado'
  const corresponde =
    rol === 'deposito_insumos' && (puedeAsignar || puedeDescargar)

  const depositos = useQuery({
    queryKey: ['depositos', 'insumos'],
    queryFn: () => listarDepositos('insumos'),
    enabled: corresponde && puedeAsignar,
  })

  const accion = useMutation({
    mutationFn: (pedido: () => Promise<unknown>) => pedido(),
    onSuccess: async () => {
      await clienteConsultas.invalidateQueries({
        queryKey: ['remito', remito.id],
      })
      await clienteConsultas.invalidateQueries({ queryKey: ['remitos'] })
    },
  })

  if (!corresponde) return null

  return (
    <section className="rounded-lg border-2 border-sky-300 bg-sky-50 p-6">
      <h2 className="mb-4 text-lg font-bold text-slate-800">
        Depósito de insumos
      </h2>

      {puedeAsignar && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700">
            Depósito de descarga
            <select
              value={depositoId}
              onChange={(evento) => setDepositoId(evento.target.value)}
              className="mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2"
            >
              <option value="">Elegí un depósito</option>
              {depositos.data?.map((deposito) => (
                <option key={deposito.id} value={deposito.id}>
                  {deposito.nombre}
                  {deposito.lugar_disponible ? '' : ' (sin lugar)'}
                </option>
              ))}
            </select>
          </label>
          {depositos.isPending && (
            <p className="mt-1 text-xs text-slate-500">
              Cargando depósitos...
            </p>
          )}
          {depositos.isError && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {depositos.error.message}
            </p>
          )}
          <button
            type="button"
            onClick={() =>
              accion.mutate(() =>
                asignarDeposito(remito.id, Number(depositoId)),
              )
            }
            disabled={accion.isPending || depositoId === ''}
            className="mt-3 rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-60"
          >
            Asignar depósito
          </button>
        </div>
      )}

      {puedeEsperar && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700">
            Detalle de la espera (opcional)
            <input
              type="text"
              value={detalle}
              onChange={(evento) => setDetalle(evento.target.value)}
              className="mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2"
            />
          </label>
          <button
            type="button"
            onClick={() =>
              accion.mutate(() => marcarEspera(remito.id, detalle.trim()))
            }
            disabled={accion.isPending}
            className="mt-3 rounded bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-700 disabled:opacity-60"
          >
            Marcar espera (no hay lugar)
          </button>
        </div>
      )}

      {puedeDescargar && (
        <div className="mb-4">
          <p className="mb-3 text-sm text-slate-600">
            El camión ya ingresó. Al confirmar la descarga, la mercadería se
            suma al stock.
          </p>
          <button
            type="button"
            onClick={() => accion.mutate(() => confirmarDescarga(remito.id))}
            disabled={accion.isPending}
            className="rounded bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60"
          >
            Confirmar descarga
          </button>
        </div>
      )}

      {accion.isError && (
        <p role="alert" className="text-sm text-red-600">
          {accion.error.message}
        </p>
      )}
    </section>
  )
}