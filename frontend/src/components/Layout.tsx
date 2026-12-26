import { Outlet } from 'react-router-dom'

import { NOMBRE_ROL } from '../roles'
import { useAuth } from '../store/auth'

export default function Layout() {
  const usuario = useAuth((estado) => estado.usuario)
  const cerrarSesion = useAuth((estado) => estado.cerrarSesion)

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between bg-blue-800 px-6 py-3 text-white">
        <span className="font-bold">Gestión de Turnos de Camiones</span>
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