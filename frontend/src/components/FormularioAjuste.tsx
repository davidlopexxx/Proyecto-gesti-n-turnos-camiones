import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'

import { listarDepositos, listarProductos } from '../api/catalogos'
import { registrarAjuste } from '../api/stock'
import { ESTILO_CAMPO } from '../estilos'
import { useAuth } from '../store/auth'
import type { Rol, TipoDeposito, TipoMovimiento } from '../types'
import Campo from './Campo'

const ROLES_QUE_AJUSTAN: Rol[] = [
  'deposito_insumos',
  'deposito_expedicion',
  'analista_insumos',
]

const AREA_POR_ROL: Partial<Record<Rol, TipoDeposito>> = {
  deposito_insumos: 'insumos',
  deposito_expedicion: 'expedicion',
}

export default function FormularioAjuste() {
  const rol = useAuth((estado) => estado.usuario?.rol)
  const queryClient = useQueryClient()

  const [productoId, setProductoId] = useState('')
  const [depositoId, setDepositoId] = useState('')
  const [tipo, setTipo] = useState<TipoMovimiento>('entrada')
  const [cantidad, setCantidad] = useState('')
  const [motivo, setMotivo] = useState('')

  const area = rol ? AREA_POR_ROL[rol] : undefined

  const productos = useQuery({
    queryKey: ['productos'],
    queryFn: listarProductos,
  })
  const depositos = useQuery({
    queryKey: ['depositos', area ?? 'todos'],
    queryFn: () => listarDepositos(area),
  })

  const registrar = useMutation({
    mutationFn: registrarAjuste,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock'] })
      setCantidad('')
      setMotivo('')
    },
  })

  if (!rol || !ROLES_QUE_AJUSTAN.includes(rol)) {
    return null
  }

  const completo =
    productoId !== '' &&
    depositoId !== '' &&
    Number(cantidad) > 0 &&
    motivo.trim().length >= 3

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    registrar.mutate({
      producto_id: Number(productoId),
      deposito_id: Number(depositoId),
      tipo,
      cantidad: Number(cantidad),
      motivo: motivo.trim(),
    })
  }

  return (
    <form
      onSubmit={enviar}
      className="space-y-4 rounded-lg bg-white p-6 shadow"
    >
      <h2 className="text-lg font-bold text-slate-800">
        Registrar ajuste manual
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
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
        <Campo etiqueta="Depósito">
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
        <Campo etiqueta="Tipo de movimiento">
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoMovimiento)}
            className={ESTILO_CAMPO}
          >
            <option value="entrada">Entrada (suma stock)</option>
            <option value="salida">Salida (resta stock)</option>
          </select>
        </Campo>
        <Campo etiqueta="Cantidad">
          <input
            type="number"
            min={1}
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            className={ESTILO_CAMPO}
          />
        </Campo>
      </div>

      <Campo etiqueta="Motivo (por ejemplo: rotura, conteo de inventario)">
        <input
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          maxLength={200}
          className={ESTILO_CAMPO}
        />
      </Campo>

      {registrar.isError && (
        <p role="alert" className="text-sm text-red-600">
          {registrar.error.message}
        </p>
      )}
      {registrar.isSuccess && (
        <p className="text-sm text-green-700">Ajuste registrado.</p>
      )}

      <button
        type="submit"
        disabled={!completo || registrar.isPending}
        className="rounded bg-blue-700 px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {registrar.isPending ? 'Registrando...' : 'Registrar ajuste'}
      </button>
    </form>
  )
}