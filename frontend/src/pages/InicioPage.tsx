import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'

import { listarRemitos } from '../api/remitos'
import { NOMBRE_ROL } from '../roles'
import { useAuth } from '../store/auth'
import type { EstadoRemito, Rol } from '../types'

interface Tarea {
  texto: string
  estado: EstadoRemito
}

const TAREAS: Record<Rol, Tarea[]> = {
  guardia: [
    { texto: 'Camiones listos para autorizar el ingreso', estado: 'listo_para_ingreso' },
    { texto: 'Salidas preparadas para egresar', estado: 'preparado' },
  ],
  calidad: [
    { texto: 'Remitos en estudio de Calidad', estado: 'en_estudio_calidad' },
  ],
  deposito_insumos: [
    { texto: 'Remitos para asignar depósito', estado: 'aprobado_calidad' },
    { texto: 'Camiones esperando lugar', estado: 'esperando_lugar' },
    { texto: 'Camiones ingresados para descargar', estado: 'ingresado' },
  ],
  deposito_expedicion: [
    { texto: 'Salidas preparadas', estado: 'preparado' },
  ],
  analista_insumos: [
    { texto: 'Remitos en estudio de Calidad', estado: 'en_estudio_calidad' },
    { texto: 'Camiones esperando lugar', estado: 'esperando_lugar' },
    { texto: 'Camiones listos para ingreso', estado: 'listo_para_ingreso' },
  ],
}

function TarjetaTarea({ tarea }: { tarea: Tarea }) {
  const { data, isError } = useQuery({
    queryKey: ['remitos', 'inicio', tarea.estado],
    queryFn: () => listarRemitos({ estado_general: tarea.estado }),
  })

  const valor = isError ? '-' : (data?.total ?? '...')

  return (
    <Link
      to={`/remitos?estado_general=${tarea.estado}`}
      className="block rounded-lg bg-white p-4 shadow hover:bg-slate-50"
    >
      <p className="text-xs text-slate-500">{tarea.texto}</p>
      <p className="text-2xl font-bold text-slate-800">{valor}</p>
    </Link>
  )
}

export default function InicioPage() {
  const usuario = useAuth((estado) => estado.usuario)

  if (!usuario) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Hola, {usuario.nombre}
        </h1>
        <p className="text-slate-600">
          Entraste como {NOMBRE_ROL[usuario.rol]}. Esto es lo que te espera:
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TAREAS[usuario.rol].map((tarea) => (
          <TarjetaTarea
            key={`${tarea.estado}-${tarea.texto}`}
            tarea={tarea}
          />
        ))}
      </div>
    </div>
  )
}