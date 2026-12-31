import { NavLink, Outlet } from 'react-router-dom'

import { NOMBRE_ROL } from '../roles'
import { useAuth } from '../store/auth'
import type { Rol } from '../types'

interface Enlace {
  ruta: string
  texto: string
  roles?: Rol[]
}

const ENLACES: Enlace[] = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/remitos', texto: 'Remitos' },
  { ruta: '/turnos', texto: 'Turnos' },
  { ruta: '/stock', texto: 'Stock' },
  { ruta: '/reportes', texto: 'Reportes', roles: ['analista_insumos'] },
]

function claseEnlace({ isActive }: { isActive: boolean }) {
  return `rounded px-3 py-1 ${isActive ? 'bg-white/25' : 'hover:bg-white/15'}`
}

export default function Layout() {
  const usuario = useAuth((estado) => estado.usuario)
  const cerrarSesion = useAuth((estado) => estado.cerrarSesion)
  const enlacesVisibles = ENLACES.filter(
    (enlace) =>
      !enlace.roles || (usuario !== null && enlace.roles.includes(usuario.rol)),
  )

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-blue-800 px-6 py-3 text-white">
        <div className="flex items-center gap-6">
          <span className="font-bold">Gestión de Turnos de Camiones</span>
          <nav className="flex gap-2 text-sm">
            {enlacesVisibles.map((enlace) => (
              <NavLink
                key={enlace.ruta}
                to={enlace.ruta}
                end
                className={claseEnlace}
              >
                {enlace.texto}
              </NavLink>
            ))}
          </nav>
        </div>

        {usuario && (
          <div className="flex items-center gap-4 text-sm">
            <span>
              {usuario.nombre} · {NOMBRE_ROL[usuario.rol]}
            </span>
            <button
              type="button"
              onClick={cerrarSesion}
              className="rounded bg-white/15 px-3 py-1 hover:bg-white/25"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-5xl p-6">
        <Outlet />
      </main>
    </div>
  )
}