import { useQuery } from '@tanstack/react-query'

import { obtenerConciliacion, obtenerResumen } from '../api/reportes'
import { NOMBRE_ESTADO } from '../estados'
import { formatearMinutos } from '../formato'
import { useAuth } from '../store/auth'
import type { EstadoRemito } from '../types'

interface IndicadorProps {
  titulo: string
  valor: string | number
}

function Indicador({ titulo, valor }: IndicadorProps) {
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <p className="text-xs text-slate-500">{titulo}</p>
      <p className="text-2xl font-bold text-slate-800">{valor}</p>
    </div>
  )
}

interface ListaConteoProps {
  titulo: string
  datos: Record<string, number>
  traducir?: (clave: string) => string
}

function ListaConteo({
  titulo,
  datos,
  traducir = (clave) => clave,
}: ListaConteoProps) {
  const filas = Object.entries(datos)

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-3 text-lg font-bold text-slate-800">{titulo}</h2>
      {filas.length === 0 ? (
        <p className="text-sm text-slate-500">Sin datos todavía.</p>
      ) : (
        <ul className="divide-y divide-slate-100 text-sm">
          {filas.map(([clave, cantidad]) => (
            <li key={clave} className="flex justify-between gap-4 py-2">
              <span className="first-letter:uppercase">{traducir(clave)}</span>
              <span className="font-medium">{cantidad}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function ReportesPage() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const habilitado = rol === 'analista_insumos'

  const resumen = useQuery({
    queryKey: ['reportes', 'resumen'],
    queryFn: obtenerResumen,
    enabled: habilitado,
  })
  const conciliacion = useQuery({
    queryKey: ['reportes', 'conciliacion'],
    queryFn: obtenerConciliacion,
    enabled: habilitado,
  })

  if (!habilitado) {
    return (
      <p className="text-slate-600">
        Solo el Analista de Insumos puede ver los reportes.
      </p>
    )
  }

  if (resumen.isPending || conciliacion.isPending) {
    return <p className="text-slate-500">Cargando reportes...</p>
  }

  if (resumen.isError || conciliacion.isError) {
    return (
      <p role="alert" className="text-red-600">
        {resumen.error?.message ?? conciliacion.error?.message}
      </p>
    )
  }

  const datos = resumen.data

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Reportes</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Indicador titulo="Camiones esperando" valor={datos.camiones_esperando} />
        <Indicador titulo="Camiones sin lugar" valor={datos.camiones_sin_lugar} />
        <Indicador titulo="Entradas registradas" valor={datos.total_entradas} />
        <Indicador titulo="Salidas registradas" valor={datos.total_salidas} />
        <Indicador
          titulo="Tasa de rechazo de Calidad"
          valor={
            datos.tasa_rechazo_pct === null ? '-' : `${datos.tasa_rechazo_pct}%`
          }
        />
        <Indicador
          titulo="Validaciones resueltas"
          valor={datos.validaciones_resueltas}
        />
        <Indicador
          titulo="Tiempo promedio de Calidad"
          valor={formatearMinutos(datos.tiempo_promedio_calidad_min)}
        />
        <Indicador
          titulo="Promedio de llegada a ingreso"
          valor={formatearMinutos(datos.tiempo_promedio_llegada_a_ingreso_min)}
        />
        <Indicador
          titulo="Promedio de ingreso a descarga"
          valor={formatearMinutos(datos.tiempo_promedio_ingreso_a_descarga_min)}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ListaConteo
          titulo="Remitos por estado"
          datos={datos.remitos_por_estado}
          traducir={(clave) => NOMBRE_ESTADO[clave as EstadoRemito] ?? clave}
        />
        <ListaConteo
          titulo="Rechazos por proveedor"
          datos={datos.rechazos_por_proveedor}
        />
        <ListaConteo titulo="Motivos de rechazo" datos={datos.motivos_rechazo} />
      </div>

      <section className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-1 text-lg font-bold text-slate-800">Conciliación</h2>
        <p className="mb-3 text-sm text-slate-500">
          Lo recibido (descargado) contra lo despachado (egresado), por producto.
        </p>
        {conciliacion.data.length === 0 ? (
          <p className="text-sm text-slate-500">Sin datos todavía.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Código</th>
                  <th className="py-2 pr-4">Producto</th>
                  <th className="py-2 pr-4 text-right">Recibido</th>
                  <th className="py-2 pr-4 text-right">Despachado</th>
                  <th className="py-2 text-right">Diferencia</th>
                </tr>
              </thead>
              <tbody>
                {conciliacion.data.map((fila) => (
                  <tr key={fila.producto_id} className="border-b border-slate-100">
                    <td className="py-2 pr-4 font-medium">{fila.producto_codigo}</td>
                    <td className="py-2 pr-4">{fila.producto_nombre}</td>
                    <td className="py-2 pr-4 text-right">{fila.recibido}</td>
                    <td className="py-2 pr-4 text-right">{fila.despachado}</td>
                    <td className="py-2 text-right font-medium">{fila.diferencia}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}