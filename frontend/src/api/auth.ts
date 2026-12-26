import type { LoginRespuesta } from '../types'
import { apiFetch } from './client'

export function login(email: string, password: string) {
  return apiFetch<LoginRespuesta>('/auth/login', {
    method: 'POST',
    body: new URLSearchParams({ username: email, password }),
  })
}