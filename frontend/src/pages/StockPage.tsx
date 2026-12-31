import { useQuery } from '@tanstack/react-query'

import { listarStock } from '../api/stock'
import FormularioAjuste from '../components/FormularioAjuste'
import PanelLugar from '../components/PanelLugar'
import TablaMovimientos from '../components/TablaMovimientos'

export default function StockPage() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['stock'],
    queryFn: listarStock,
  })

  if (isPending) {
    return <p className="text-slate-500">Cargando stock...</p>
  }

  if (isError) {
    return (
      <p role="alert" className="text-red-600">
        {error.message}
      </p>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-bold text-slate-800">Stock</h1>

        {data.length === 0 ? (
          <p className="text-slate-500">No hay stock registrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Código</th>
                  <th className="py-2 pr-4">Producto</th>
                  <th className="py-2 pr-4">Depósito</th>
                  <th className="py-2 text-right">Cantidad</th>
                </tr>
              </thead>
              <tbody>
                {data.map((fila) => (
                  <tr
                    key={`${fila.producto_id}-${fila.deposito_id}`}
                    className="border-b border-slate-100"
                  >
                    <td className="py-2 pr-4 font-medium">
                      {fila.producto_codigo}
                    </td>
                    <td className="py-2 pr-4">{fila.producto_nombre}</td>
                    <td className="py-2 pr-4">{fila.deposito_nombre}</td>
                    <td className="py-2 text-right font-medium">
                      {fila.cantidad}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FormularioAjuste />
      <PanelLugar />
      <TablaMovimientos />
    </div>
  )
}