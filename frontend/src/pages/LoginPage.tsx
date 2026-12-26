import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { login } from '../api/auth'
import { useAuth } from '../store/auth'

export default function LoginPage() {
  const navigate = useNavigate()
  const iniciarSesion = useAuth((estado) => estado.iniciarSesion)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const entrar = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: (datos) => {
      iniciarSesion(datos.access_token, datos.usuario)
      navigate('/', { replace: true })
    },
  })

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    entrar.mutate()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow"
      >
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            Gestión de Turnos de Camiones
          </h1>
          <p className="text-sm text-slate-500">Ingresá con tu usuario</p>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Contraseña
          <input
            type="password"
            required
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        {entrar.isError && (
          <p role="alert" className="text-sm text-red-600">
            {entrar.error.message}
          </p>
        )}

        <button
          type="submit"
          disabled={entrar.isPending}
          className="w-full rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {entrar.isPending ? 'Ingresando...' : 'Ingresar'}
        </button>

        {entrar.isPending && (
          <p className="text-xs text-slate-500">
            Si el servidor estaba dormido, la primera vez puede tardar hasta un
            minuto.
          </p>
        )}
      </form>
    </div>
  )
}