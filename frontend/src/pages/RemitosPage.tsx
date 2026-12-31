import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'

import { listarRemitos } from '../api/remitos'
import EstadoBadge from '../components/EstadoBadge'
import { NOMBRE_ESTADO } from '../estados'
import { ESTILO_CAMPO } from '../estilos'
import { formatearFecha } from '../formato'
import { useAuth } from '../store/auth'
import type { Rol } from '../types'

const ACCION_NUEVO: Partial<Record<Rol, { ruta: string; texto: string }>> = {
  deposito_expedicion: {
    ruta: '/remitos/nueva-salida',
    texto: 'Nuevo remito de salida',
  },
  guardia: {
    ruta: '/remitos/nueva-entrada',
    texto: 'Registrar llegada de camión',
  },
}

export default function RemitosPage() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const accion = rol ? ACCION_NUEVO[rol] : undefined

  const [parametros, setParametros] = useSearchParams()
  const estado = parametros.get('estado_general') ?? ''

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['remitos', { estado }],
    queryFn: () => listarRemitos({ estado_general: estado }),
    placeholderData: keepPreviousData,
  })

  if (isPending) {
    return <p className="text-slate-500">Cargando remitos...</p>
  }

  if (isError) {
    return (
      <p role="alert" className="text-red-600">
        {error.message}
      </p>
    )
  }

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">
          Remitos{' '}
          <span className="text-base font-normal text-slate-500">
            ({data.total})
          </span>
        </h1>
        {accion && (
          <Link
            to={accion.ruta}
            className="rounded bg-blue-700 px-4 py-2 text-sm text-white"
          >
            {accion.texto}
          </Link>
        )}
      </div>

      <div className="mb-4 max-w-xs">
        <label
          htmlFor="filtro-estado"
          className="mb-1 block text-sm text-slate-600"
        >
          Filtrar por estado
        </label>
        <select
          id="filtro-estado"
          value={estado}
          onChange={(evento) =>
            setParametros(
              evento.target.value
                ? { estado_general: evento.target.value }
                : {},
            )
          }
          className={ESTILO_CAMPO}
        >
          <option value="">Todos</option>
          {Object.entries(NOMBRE_ESTADO).map(([clave, nombre]) => (
            <option key={clave} value={clave}>
              {nombre}
            </option>
          ))}
        </select>
      </div>

      {data.items.length === 0 ? (
        <p className="text-slate-500">No hay remitos para mostrar.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-4">N° remito</th>
                <th className="py-2 pr-4">Tipo</th>
                <th className="py-2 pr-4">Estado</th>
                <th className="py-2 pr-4">Patente</th>
                <th className="py-2 pr-4">Chofer</th>
                <th className="py-2">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((remito) => (
                <tr key={remito.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-medium">
                    <Link
                      to={`/remitos/${remito.id}`}
                      className="text-blue-700 hover:underline"
                    >
                      {remito.numero_remito}
                    </Link>
                  </td>
                  <td className="py-2 pr-4 capitalize">{remito.tipo}</td>
                  <td className="py-2 pr-4">
                    <EstadoBadge estado={remito.estado_general} />
                  </td>
                  <td className="py-2 pr-4">{remito.camion?.patente ?? '-'}</td>
                  <td className="py-2 pr-4">{remito.chofer?.nombre ?? '-'}</td>
                  <td className="py-2">{formatearFecha(remito.fecha)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}