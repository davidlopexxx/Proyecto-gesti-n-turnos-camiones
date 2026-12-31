import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'

import { listarDepositos, listarProductos } from '../api/catalogos'
import { listarMovimientos } from '../api/stock'
import { formatearFecha } from '../formato'

export default function TablaMovimientos() {
  const movimientos = useQuery({
    queryKey: ['stock', 'movimientos'],
    queryFn: listarMovimientos,
  })
  const productos = useQuery({
    queryKey: ['productos'],
    queryFn: listarProductos,
  })
  const depositos = useQuery({
    queryKey: ['depositos', 'todos'],
    queryFn: () => listarDepositos(),
  })

  const nombreProducto = new Map<number, string>(
    (productos.data ?? []).map(
      (producto) => [producto.id, `${producto.codigo} · ${producto.nombre}`] as const,
    ),
  )
  const nombreDeposito = new Map<number, string>(
    (depositos.data ?? []).map((deposito) => [deposito.id, deposito.nombre] as const),
  )

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-3 text-lg font-bold text-slate-800">
        Movimientos de stock
        {movimientos.data && (
          <span className="ml-2 text-base font-normal text-slate-500">
            (últimos {movimientos.data.items.length} de {movimientos.data.total})
          </span>
        )}
      </h2>

      {movimientos.isPending && (
        <p className="text-sm text-slate-500">Cargando movimientos...</p>
      )}
      {movimientos.isError && (
        <p role="alert" className="text-sm text-red-600">
          {movimientos.error.message}
        </p>
      )}
      {movimientos.data && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-4">Fecha</th>
                <th className="py-2 pr-4">Producto</th>
                <th className="py-2 pr-4">Depósito</th>
                <th className="py-2 pr-4 text-right">Cantidad</th>
                <th className="py-2 pr-4">Origen</th>
                <th className="py-2">Motivo</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.data.items.map((movimiento) => (
                <tr key={movimiento.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4">{formatearFecha(movimiento.fecha)}</td>
                  <td className="py-2 pr-4">
                    {nombreProducto.get(movimiento.producto_id) ??
                      `Producto ${movimiento.producto_id}`}
                  </td>
                  <td className="py-2 pr-4">
                    {nombreDeposito.get(movimiento.deposito_id) ??
                      `Depósito ${movimiento.deposito_id}`}
                  </td>
                  <td
                    className={`py-2 pr-4 text-right font-medium ${
                      movimiento.tipo === 'salida'
                        ? 'text-red-700'
                        : 'text-green-700'
                    }`}
                  >
                    {movimiento.tipo === 'salida' ? '-' : '+'}
                    {movimiento.cantidad}
                  </td>
                  <td className="py-2 pr-4">
                    {movimiento.remito_id ? (
                      <Link
                        to={`/remitos/${movimiento.remito_id}`}
                        className="text-blue-700 hover:underline"
                      >
                        Remito n.º {movimiento.remito_id}
                      </Link>
                    ) : (
                      'Ajuste manual'
                    )}
                  </td>
                  <td className="py-2">{movimiento.motivo ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}