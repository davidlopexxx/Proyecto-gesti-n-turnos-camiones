import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'

import { listarProductos, listarProveedores } from '../api/catalogos'
import { crearTurno } from '../api/turnos'
import { ESTILO_CAMPO } from '../estilos'
import { useAuth } from '../store/auth'
import type { Rol } from '../types'
import Campo from './Campo'

const ROLES_QUE_PROGRAMAN: Rol[] = ['analista_insumos', 'guardia']

export default function FormularioTurno() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const queryClient = useQueryClient()

  const [fecha, setFecha] = useState('')
  const [productoId, setProductoId] = useState('')
  const [proveedorId, setProveedorId] = useState('')

  const productos = useQuery({
    queryKey: ['productos'],
    queryFn: listarProductos,
  })
  const proveedores = useQuery({
    queryKey: ['proveedores'],
    queryFn: listarProveedores,
  })

  const crear = useMutation({
    mutationFn: crearTurno,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['turnos'] })
      setFecha('')
      setProductoId('')
      setProveedorId('')
    },
  })

  if (!rol || !ROLES_QUE_PROGRAMAN.includes(rol)) {
    return null
  }

  const completo = fecha !== '' && productoId !== ''

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    crear.mutate({
      fecha_estimada: fecha,
      producto_id: Number(productoId),
      proveedor_id: proveedorId ? Number(proveedorId) : undefined,
    })
  }

  return (
    <form
      onSubmit={enviar}
      className="space-y-4 rounded-lg bg-white p-6 shadow"
    >
      <h2 className="text-lg font-bold text-slate-800">Programar un turno</h2>

      <div className="grid gap-4 md:grid-cols-3">
        <Campo etiqueta="Fecha estimada de llegada">
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className={ESTILO_CAMPO}
          />
        </Campo>
        <Campo etiqueta="Producto">
          <select
            value={productoId}
            onChange={(e) => setProductoId(e.target.value)}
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
        <Campo etiqueta="Proveedor (opcional)">
          <select
            value={proveedorId}
            onChange={(e) => setProveedorId(e.target.value)}
            className={ESTILO_CAMPO}
          >
            <option value="">Sin proveedor</option>
            {(proveedores.data ?? []).map((proveedor) => (
              <option key={proveedor.id} value={proveedor.id}>
                {proveedor.nombre}
              </option>
            ))}
          </select>
        </Campo>
      </div>

      {crear.isError && (
        <p role="alert" className="text-sm text-red-600">
          {crear.error.message}
        </p>
      )}
      {crear.isSuccess && (
        <p className="text-sm text-green-700">Turno programado.</p>
      )}

      <button
        type="submit"
        disabled={!completo || crear.isPending}
        className="rounded bg-blue-700 px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {crear.isPending ? 'Guardando...' : 'Programar turno'}
      </button>
    </form>
  )
}