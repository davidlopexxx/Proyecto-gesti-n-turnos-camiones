import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { cambiarLugar, listarDepositos } from '../api/catalogos'
import { useAuth } from '../store/auth'
import type { Rol } from '../types'

const ROLES_QUE_CAMBIAN: Rol[] = [
  'deposito_insumos',
  'deposito_expedicion',
  'analista_insumos',
]

export default function PanelLugar() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const queryClient = useQueryClient()

  const depositos = useQuery({
    queryKey: ['depositos', 'todos'],
    queryFn: () => listarDepositos(),
  })

  const cambiar = useMutation({
    mutationFn: (datos: { id: number; disponible: boolean }) =>
      cambiarLugar(datos.id, datos.disponible),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['depositos'] }),
  })

  const puedeCambiar = rol !== undefined && ROLES_QUE_CAMBIAN.includes(rol)

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-1 text-lg font-bold text-slate-800">
        Lugar disponible en los depósitos
      </h2>
      <p className="mb-3 text-sm text-slate-500">
        Si un depósito está sin lugar, no se le pueden asignar camiones.
      </p>

      {depositos.isPending && (
        <p className="text-sm text-slate-500">Cargando depósitos...</p>
      )}
      {depositos.isError && (
        <p role="alert" className="text-sm text-red-600">
          {depositos.error.message}
        </p>
      )}
      {cambiar.isError && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {cambiar.error.message}
        </p>
      )}
      {depositos.data && (
        <ul className="divide-y divide-slate-100 text-sm">
          {depositos.data.map((deposito) => (
            <li
              key={deposito.id}
              className="flex items-center justify-between gap-4 py-2"
            >
              <div>
                <p className="font-medium text-slate-800">{deposito.nombre}</p>
                <p className="text-slate-500 capitalize">{deposito.tipo}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2 py-1 text-xs ${
                    deposito.lugar_disponible
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {deposito.lugar_disponible ? 'Con lugar' : 'Sin lugar'}
                </span>
                {puedeCambiar && (
                  <button
                    type="button"
                    onClick={() =>
                      cambiar.mutate({
                        id: deposito.id,
                        disponible: !deposito.lugar_disponible,
                      })
                    }
                    disabled={cambiar.isPending}
                    className="rounded border border-slate-300 px-3 py-1 text-slate-700 disabled:opacity-50"
                  >
                    {deposito.lugar_disponible
                      ? 'Marcar sin lugar'
                      : 'Marcar con lugar'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}