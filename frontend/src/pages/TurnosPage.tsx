import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { cancelarTurno, listarTurnos } from '../api/turnos'
import FormularioTurno from '../components/FormularioTurno'
import { formatearDia } from '../formato'
import { useAuth } from '../store/auth'
import type { EstadoTurno, Rol } from '../types'

const ROLES_QUE_CANCELAN: Rol[] = ['analista_insumos', 'guardia']

const ESTADO_TURNO: Record<EstadoTurno, { texto: string; clase: string }> = {
  pendiente: { texto: 'Pendiente', clase: 'bg-amber-100 text-amber-800' },
  confirmado: {
    texto: 'Confirmado (llegó)',
    clase: 'bg-green-100 text-green-800',
  },
  cancelado: { texto: 'Cancelado', clase: 'bg-slate-200 text-slate-600' },
}

export default function TurnosPage() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const queryClient = useQueryClient()

  const turnos = useQuery({
    queryKey: ['turnos'],
    queryFn: () => listarTurnos(),
  })

  const cancelar = useMutation({
    mutationFn: cancelarTurno,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['turnos'] }),
  })

  const puedeCancelar = rol !== undefined && ROLES_QUE_CANCELAN.includes(rol)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Turnos</h1>

      <FormularioTurno />

      <section className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-3 text-lg font-bold text-slate-800">
          Turnos programados
        </h2>

        {turnos.isPending && (
          <p className="text-sm text-slate-500">Cargando turnos...</p>
        )}
        {turnos.isError && (
          <p role="alert" className="text-sm text-red-600">
            {turnos.error.message}
          </p>
        )}
        {cancelar.isError && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {cancelar.error.message}
          </p>
        )}
        {turnos.data &&
          (turnos.data.length === 0 ? (
            <p className="text-sm text-slate-500">
              No hay turnos programados.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Fecha estimada</th>
                    <th className="py-2 pr-4">Producto</th>
                    <th className="py-2 pr-4">Proveedor</th>
                    <th className="py-2 pr-4">Estado</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {turnos.data.map((turno) => (
                    <tr key={turno.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4 font-medium">
                        {formatearDia(turno.fecha_estimada)}
                      </td>
                      <td className="py-2 pr-4">
                        {turno.producto
                          ? `${turno.producto.codigo} · ${turno.producto.nombre}`
                          : `Producto ${turno.producto_id}`}
                      </td>
                      <td className="py-2 pr-4">
                        {turno.proveedor?.nombre ?? '-'}
                      </td>
                      <td className="py-2 pr-4">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${ESTADO_TURNO[turno.estado].clase}`}
                        >
                          {ESTADO_TURNO[turno.estado].texto}
                        </span>
                      </td>
                      <td className="py-2 text-right">
                        {puedeCancelar && turno.estado === 'pendiente' && (
                          <button
                            type="button"
                            onClick={() => cancelar.mutate(turno.id)}
                            disabled={cancelar.isPending}
                            className="rounded border border-slate-300 px-3 py-1 text-slate-700 disabled:opacity-50"
                          >
                            Cancelar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
      </section>
    </div>
  )
}