import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

import { listarDepositos, listarProductos } from '../api/catalogos'
import { crearSalida } from '../api/remitos'
import { useAuth } from '../store/auth'

interface LineaForm {
  productoId: string
  cantidad: string
}

const LINEA_VACIA: LineaForm = { productoId: '', cantidad: '' }
const ESTILO_CAMPO = 'w-full rounded border border-slate-300 px-3 py-2 text-sm'

function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-slate-600">{etiqueta}</span>
      {children}
    </label>
  )
}

export default function NuevaSalidaPage() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [depositoId, setDepositoId] = useState('')
  const [precinto, setPrecinto] = useState('')
  const [patente, setPatente] = useState('')
  const [choferDni, setChoferDni] = useState('')
  const [choferNombre, setChoferNombre] = useState('')
  const [lineas, setLineas] = useState<LineaForm[]>([LINEA_VACIA])

  const depositos = useQuery({
    queryKey: ['depositos', 'expedicion'],
    queryFn: () => listarDepositos('expedicion'),
  })
  const productos = useQuery({
    queryKey: ['productos'],
    queryFn: listarProductos,
  })

  const crear = useMutation({
    mutationFn: crearSalida,
    onSuccess: (remito) => {
      queryClient.invalidateQueries({ queryKey: ['remitos'] })
      navigate(`/remitos/${remito.id}`)
    },
  })

  if (rol !== 'deposito_expedicion') {
    return (
      <p className="text-slate-600">
        Solo Depósito de Expedición puede armar remitos de salida.
      </p>
    )
  }

  const completo =
    depositoId !== '' &&
    precinto.trim() !== '' &&
    patente.trim() !== '' &&
    choferDni.trim() !== '' &&
    choferNombre.trim() !== '' &&
    lineas.every((linea) => linea.productoId !== '' && Number(linea.cantidad) > 0)

  function cambiarLinea(indice: number, cambios: Partial<LineaForm>) {
    setLineas(lineas.map((linea, i) => (i === indice ? { ...linea, ...cambios } : linea)))
  }

  function quitarLinea(indice: number) {
    setLineas(lineas.filter((_, i) => i !== indice))
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    crear.mutate({
      numero_precinto: precinto.trim(),
      deposito_id: Number(depositoId),
      patente: patente.trim().toUpperCase(),
      chofer_dni: choferDni.trim(),
      chofer_nombre: choferNombre.trim(),
      items: lineas.map((linea) => ({
        producto_id: Number(linea.productoId),
        cantidad: Number(linea.cantidad),
      })),
    })
  }

  return (
    <form onSubmit={enviar} className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Nuevo remito de salida</h1>

      <section className="grid gap-4 rounded-lg bg-white p-6 shadow md:grid-cols-2">
        <Campo etiqueta="Depósito de expedición">
          <select
            value={depositoId}
            onChange={(e) => setDepositoId(e.target.value)}
            className={ESTILO_CAMPO}
          >
            <option value="">Elegí un depósito</option>
            {(depositos.data ?? []).map((deposito) => (
              <option key={deposito.id} value={deposito.id}>
                {deposito.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Número de precinto">
          <input
            value={precinto}
            onChange={(e) => setPrecinto(e.target.value)}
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
      </section>

      <section className="space-y-3 rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-bold text-slate-800">Productos</h2>
        {lineas.map((linea, indice) => (
          <div key={indice} className="flex items-end gap-3">
            <div className="flex-1">
              <Campo etiqueta="Producto">
                <select
                  value={linea.productoId}
                  onChange={(e) => cambiarLinea(indice, { productoId: e.target.value })}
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
            <div className="w-32">
              <Campo etiqueta="Cajas">
                <input
                  type="number"
                  min={1}
                  value={linea.cantidad}
                  onChange={(e) => cambiarLinea(indice, { cantidad: e.target.value })}
                  className={ESTILO_CAMPO}
                />
              </Campo>
            </div>
            {lineas.length > 1 && (
              <button
                type="button"
                onClick={() => quitarLinea(indice)}
                className="rounded border border-slate-300 px-3 py-2 text-sm text-slate-600"
              >
                Quitar
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setLineas([...lineas, LINEA_VACIA])}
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
        {crear.isPending ? 'Creando...' : 'Crear remito de salida'}
      </button>
    </form>
  )
}