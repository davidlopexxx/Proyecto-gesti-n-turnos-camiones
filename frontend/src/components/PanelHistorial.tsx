import { useQuery } from '@tanstack/react-query'

import { listarHistorial } from '../api/remitos'
import { formatearFecha } from '../formato'
import EstadoBadge from './EstadoBadge'

interface Props {
  remitoId: number
}

export default function PanelHistorial({ remitoId }: Props) {
  const historial = useQuery({
    queryKey: ['remito', remitoId, 'historial'],
    queryFn: () => listarHistorial(remitoId),
  })

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-3 text-lg font-bold text-slate-800">Bitácora</h2>

      {historial.isPending && (
        <p className="text-sm text-slate-500">Cargando bitácora...</p>
      )}
      {historial.isError && (
        <p role="alert" className="text-sm text-red-600">
          {historial.error.message}
        </p>
      )}
      {historial.data && (
        <ol className="space-y-4 text-sm">
          {historial.data.map((evento) => (
            <li key={evento.id} className="border-l-2 border-blue-200 pl-4">
              <div className="flex items-center gap-2">
                <EstadoBadge estado={evento.estado_nuevo} />
                <span className="text-slate-500">
                  {formatearFecha(evento.creado_en)}
                </span>
              </div>
              {evento.detalle && (
                <p className="mt-1 text-slate-700">{evento.detalle}</p>
              )}
              <p className="text-xs text-slate-500">
                {evento.usuario_id
                  ? `Usuario n.º ${evento.usuario_id}`
                  : 'Sistema'}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}