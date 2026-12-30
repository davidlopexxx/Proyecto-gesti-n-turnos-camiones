import { useState } from 'react'

import { autorizarIngreso, registrarEgreso } from '../api/remitos'
import { useAccionRemito } from '../hooks/useAccionRemito'
import { useAuth } from '../store/auth'
import type { Remito } from '../types'

export default function PanelGuardia({ remito }: { remito: Remito }) {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const accion = useAccionRemito(remito.id)
  const [precinto, setPrecinto] = useState('')

  const puedeAutorizar = remito.estado_general === 'listo_para_ingreso'
  const puedeEgresar = remito.estado_general === 'preparado'

  if (rol !== 'guardia' || !(puedeAutorizar || puedeEgresar)) return null

  return (
    <section className="rounded-lg border-2 border-indigo-300 bg-indigo-50 p-6">
      <h2 className="mb-4 text-lg font-bold text-slate-800">Guardia</h2>

      {puedeAutorizar && (
        <div className="mb-4">
          <p className="mb-3 text-sm text-slate-600">
            Calidad aprobó la mercadería y Depósito asignó el lugar de descarga.
            Podés dejar entrar al camión.
          </p>
          <button
            type="button"
            onClick={() => accion.mutate(() => autorizarIngreso(remito.id))}
            disabled={accion.isPending}
            className="rounded bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            Autorizar ingreso
          </button>
        </div>
      )}

      {puedeEgresar && (
        <div className="mb-4">
          <p className="mb-3 text-sm text-slate-600">
            Controlá que el precinto físico del camión coincida con el del
            remito. Si no coincide, el egreso se bloquea y queda registrado en
            la bitácora.
          </p>
          <label className="block text-sm font-medium text-slate-700">
            Número de precinto del camión
            <input
              type="text"
              value={precinto}
              onChange={(evento) => setPrecinto(evento.target.value)}
              className="mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2"
            />
          </label>
          <button
            type="button"
            onClick={() =>
              accion.mutate(() => registrarEgreso(remito.id, precinto.trim()))
            }
            disabled={accion.isPending || precinto.trim() === ''}
            className="mt-3 rounded bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            Registrar egreso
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