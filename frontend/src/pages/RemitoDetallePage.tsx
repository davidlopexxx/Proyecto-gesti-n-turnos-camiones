import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'

import { obtenerRemito } from '../api/remitos'
import EstadoBadge from '../components/EstadoBadge'
import PanelCalidad from '../components/PanelCalidad'
import PanelDeposito from '../components/PanelDeposito'
import PanelDocumentos from '../components/PanelDocumentos'
import PanelGuardia from '../components/PanelGuardia'
import PanelHistorial from '../components/PanelHistorial'
import { formatearFecha } from '../formato'
import type { Remito } from '../types'

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{etiqueta}</dt>
      <dd className="font-medium text-slate-800">{valor}</dd>
    </div>
  )
}


function textoPrecinto(remito: Remito): string {
  if (remito.tipo === 'entrada') {
    return '-'
  }
  return remito.numero_precinto ?? 'Oculto (control a ciegas)'
}

export default function RemitoDetallePage() {
  const { id } = useParams()
  const remitoId = Number(id)

  const {
    data: remito,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ['remito', remitoId],
    queryFn: () => obtenerRemito(remitoId),
  })

  if (isPending) {
    return <p className="text-slate-500">Cargando remito...</p>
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
      <Link to="/remitos" className="text-sm text-blue-700 hover:underline">
        ← Volver a remitos
      </Link>

      <section className="rounded-lg bg-white p-6 shadow">
        <div className="mb-4 flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-800">
            Remito {remito.numero_remito}
          </h1>
          <EstadoBadge estado={remito.estado_general} />
        </div>

        <dl className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
          <Dato
            etiqueta="Tipo"
            valor={remito.tipo === 'entrada' ? 'Entrada' : 'Salida'}
          />
          <Dato etiqueta="Fecha" valor={formatearFecha(remito.fecha)} />
          <Dato etiqueta="Patente" valor={remito.camion?.patente ?? '-'} />
          <Dato etiqueta="Chofer" valor={remito.chofer?.nombre ?? '-'} />
          <Dato etiqueta="DNI del chofer" valor={remito.chofer?.dni ?? '-'} />
          <Dato etiqueta="Precinto" valor={textoPrecinto(remito)} />
          <Dato etiqueta="Ingresó" valor={formatearFecha(remito.ingresado_en)} />
          <Dato
            etiqueta="Descargó"
            valor={formatearFecha(remito.descargado_en)}
          />
          <Dato etiqueta="Egresó" valor={formatearFecha(remito.egresado_en)} />
        </dl>
      </section>

        <PanelCalidad remito={remito} />
        <PanelDeposito remito={remito} />
        <PanelGuardia remito={remito} />

      <section className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-3 text-lg font-bold text-slate-800">Productos</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500">
            <tr>
              <th className="py-2 pr-4">Producto</th>
              <th className="py-2 pr-4">Cantidad</th>
              <th className="py-2 pr-4">Unidad</th>
              <th className="py-2">Lote</th>
            </tr>
          </thead>
          <tbody>
            {remito.items.map((item) => (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="py-2 pr-4">
                  {item.producto
                    ? `${item.producto.codigo} · ${item.producto.nombre}`
                    : `Producto ${item.producto_id}`}
                </td>
                <td className="py-2 pr-4">{item.cantidad}</td>
                <td className="py-2 pr-4">{item.unidad}</td>
                <td className="py-2">{item.numero_lote ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {remito.validaciones.length > 0 && (
        <section className="rounded-lg bg-white p-6 shadow">
          <h2 className="mb-3 text-lg font-bold text-slate-800">
            Validación de Calidad
          </h2>
          <ul className="space-y-3 text-sm">
            {remito.validaciones.map((validacion) => (
              <li key={validacion.id}>
                <p className="font-medium capitalize text-slate-800">
                  {validacion.estado}
                </p>
                <p className="text-slate-600">
                  Resolución: {formatearFecha(validacion.fecha_resolucion)}
                </p>
                {validacion.motivo_rechazo && (
                  <p className="text-red-700">
                    Motivo: {validacion.motivo_rechazo}
                  </p>
                )}
                {validacion.resultado_prueba_fisica && (
                  <p className="text-slate-600">
                    Prueba física: {validacion.resultado_prueba_fisica}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      
      <PanelDocumentos remitoId={remito.id} />
      <PanelHistorial remitoId={remito.id} />
    </div>
  )
}