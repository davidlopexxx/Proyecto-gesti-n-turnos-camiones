import { NOMBRE_ROL } from '../roles'
import { useAuth } from '../store/auth'

export default function InicioPage() {
  const usuario = useAuth((estado) => estado.usuario)

  if (!usuario) return null

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-slate-800">
        Hola, {usuario.nombre}
      </h1>
      <p className="mt-2 text-slate-600">
        Entraste como <strong>{NOMBRE_ROL[usuario.rol]}</strong>.
      </p>
    </section>
  )
}