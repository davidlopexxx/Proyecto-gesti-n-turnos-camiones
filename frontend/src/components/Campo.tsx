import type { ReactNode } from 'react'

interface CampoProps {
  etiqueta: string
  children: ReactNode
}

export default function Campo({ etiqueta, children }: CampoProps) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-slate-600">{etiqueta}</span>
      {children}
    </label>
  )
}