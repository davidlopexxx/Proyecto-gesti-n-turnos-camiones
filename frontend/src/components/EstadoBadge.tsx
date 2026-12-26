import { COLOR_ESTADO, NOMBRE_ESTADO } from '../estados'
import type { EstadoRemito } from '../types'

export default function EstadoBadge({ estado }: { estado: EstadoRemito }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${COLOR_ESTADO[estado]}`}
    >
      {NOMBRE_ESTADO[estado]}
    </span>
  )
}