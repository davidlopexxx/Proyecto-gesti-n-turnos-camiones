import { useQuery } from '@tanstack/react-query'

import { listarRemitos } from '../api/remitos'

import EstadoBadge from '../components/EstadoBadge'

function formatearFecha(texto: string) {
  return new Date(texto).toLocaleString('es-AR')
}

export default function RemitosPage() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['remitos'],
    queryFn: () => listarRemitos(),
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
      <h1 className="mb-4 text-2xl font-bold text-slate-800">
        Remitos{' '}
        <span className="text-base font-normal text-slate-500">
          ({data.total})
        </span>
      </h1>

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
                    {remito.numero_remito}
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