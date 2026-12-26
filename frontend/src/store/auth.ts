import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { Usuario } from '../types'

interface AuthState {
  token: string | null
  usuario: Usuario | null
  iniciarSesion: (token: string, usuario: Usuario) => void
  cerrarSesion: () => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      usuario: null,
      iniciarSesion: (token, usuario) => set({ token, usuario }),
      cerrarSesion: () => set({ token: null, usuario: null }),
    }),
    {
      name: 'sesion-turnos',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
)