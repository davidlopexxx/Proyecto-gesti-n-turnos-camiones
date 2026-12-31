import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { listarProductos } from '../api/catalogos'
import { crearEntrada } from '../api/remitos'
import { listarTurnos } from '../api/turnos'
import Campo from '../components/Campo'
import { ESTILO_CAMPO } from '../estilos'
import { formatearDia } from '../formato'
import { useLineas } from '../hooks/useLineas'
import { useAuth } from '../store/auth'

interface LineaForm {
  productoId: string
  cantidad: string
  unidad: string
  lote: string
}

const UNIDADES = ['bolsas', 'cajas', 'kg']
const LINEA_VACIA: LineaForm = {
  productoId: '',
  cantidad: '',
  unidad: UNIDADES[0],
  lote: '',
}

export default function NuevaEntradaPage() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [turnoId, setTurnoId] = useState('')
  const [numeroRemito, setNumeroRemito] = useState('')
  const [patente, setPatente] = useState('')
  const [choferNombre, setChoferNombre] = useState('')
  const [choferDni, setChoferDni] = useState('')
  const [choferTelefono, setChoferTelefono] = useState('')
  const { lineas, cambiar, agregar, quitar } = useLineas(LINEA_VACIA)

  const productos = useQuery({
    queryKey: ['productos'],
    queryFn: listarProductos,
  })

  const turnos = useQuery({
    queryKey: ['turnos', 'pendientes-sin-remito'],
    queryFn: () => listarTurnos({ estado: 'pendiente', sin_remito: true }),
  })

  const crear = useMutation({
    mutationFn: crearEntrada,
    onSuccess: (remito) => {
      queryClient.invalidateQueries({ queryKey: ['remitos'] })
      queryClient.invalidateQueries({ queryKey: ['turnos'] })
      navigate(`/remitos/${remito.id}`)
    },
  })

  if (rol !== 'guardia') {
    return (
      <p className="text-slate-600">
        Solo la Guardia puede registrar la llegada de un camión.
      </p>
    )
  }

  const completo =
    numeroRemito.trim() !== '' &&
    patente.trim() !== '' &&
    choferNombre.trim() !== '' &&
    choferDni.trim() !== '' &&
    lineas.every(
      (linea) =>
        linea.productoId !== '' &&
        Number(linea.cantidad) > 0 &&
        linea.lote.trim() !== '',
    )

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    crear.mutate({
      turno_id: turnoId ? Number(turnoId) : undefined,
      numero_remito: numeroRemito.trim(),
      patente: patente.trim().toUpperCase(),
      chofer_dni: choferDni.trim(),
      chofer_nombre: choferNombre.trim(),
      chofer_telefono: choferTelefono.trim() || undefined,
      items: lineas.map((linea) => ({
        producto_id: Number(linea.productoId),
        cantidad: Number(linea.cantidad),
        unidad: linea.unidad,
        numero_lote: linea.lote.trim(),
      })),
    })
  }

  return (
    <form onSubmit={enviar} className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">
        Registrar llegada de camión
      </h1>

      <section className="grid gap-4 rounded-lg bg-white p-6 shadow md:grid-cols-2">
                <Campo etiqueta="Turno programado (opcional)">
          <select
            value={turnoId}
            onChange={(e) => setTurnoId(e.target.value)}
            className={ESTILO_CAMPO}
          >
            <option value="">Sin turno</option>
            {(turnos.data ?? []).map((turno) => (
              <option key={turno.id} value={turno.id}>
                {formatearDia(turno.fecha_estimada)} ·{' '}
                {turno.producto?.nombre ?? `Producto ${turno.producto_id}`}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Número de remito del proveedor">
          <input
            value={numeroRemito}
            onChange={(e) => setNumeroRemito(e.target.value)}
            className={ESTILO_CAMPO}
          />
        </Campo>
        <Campo etiqueta="Patente del camión">
          <input
            value={patente}
            onChange={(e) => setPatente(e.target.value)}
            className={ESTILO_CAMPO}
          />
        </Campo>
        <Campo etiqueta="Nombre del chofer">
          <input
            value={choferNombre}
            onChange={(e) => setChoferNombre(e.target.value)}
            className={ESTILO_CAMPO}
          />
        </Campo>
        <Campo etiqueta="DNI del chofer">
          <input
            value={choferDni}
            onChange={(e) => setChoferDni(e.target.value)}
            className={ESTILO_CAMPO}
          />
        </Campo>
        <Campo etiqueta="Teléfono del chofer (opcional)">
          <input
            value={choferTelefono}
            onChange={(e) => setChoferTelefono(e.target.value)}
            className={ESTILO_CAMPO}
          />
        </Campo>
      </section>

      <section className="space-y-3 rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-bold text-slate-800">Mercadería</h2>
        {lineas.map((linea, indice) => (
          <div key={indice} className="flex items-end gap-3">
            <div className="flex-1">
              <Campo etiqueta="Producto">
                <select
                  value={linea.productoId}
                  onChange={(e) => cambiar(indice, { productoId: e.target.value })}
                  className={ESTILO_CAMPO}
                >
                  <option value="">Elegí un producto</option>
                  {(productos.data ?? []).map((producto) => (
                    <option key={producto.id} value={producto.id}>
                      {producto.codigo} · {producto.nombre}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
            <div className="w-28">
              <Campo etiqueta="Cantidad">
                <input
                  type="number"
                  min={1}
                  value={linea.cantidad}
                  onChange={(e) => cambiar(indice, { cantidad: e.target.value })}
                  className={ESTILO_CAMPO}
                />
              </Campo>
            </div>
            <div className="w-28">
              <Campo etiqueta="Unidad">
                <select
                  value={linea.unidad}
                  onChange={(e) => cambiar(indice, { unidad: e.target.value })}
                  className={ESTILO_CAMPO}
                >
                  {UNIDADES.map((unidad) => (
                    <option key={unidad} value={unidad}>
                      {unidad}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
            <div className="w-40">
              <Campo etiqueta="N° de lote">
                <input
                  value={linea.lote}
                  onChange={(e) => cambiar(indice, { lote: e.target.value })}
                  className={ESTILO_CAMPO}
                />
              </Campo>
            </div>
            {lineas.length > 1 && (
              <button
                type="button"
                onClick={() => quitar(indice)}
                className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-600"
              >
                Quitar
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={agregar}
          className="text-sm text-blue-700 hover:underline"
        >
          + Agregar otro producto
        </button>
      </section>

      {crear.isError && (
        <p role="alert" className="text-sm text-red-600">
          {crear.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={!completo || crear.isPending}
        className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50"
      >
        {crear.isPending ? 'Registrando...' : 'Registrar llegada'}
      </button>
    </form>
  )
}