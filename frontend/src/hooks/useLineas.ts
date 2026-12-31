import { useState } from 'react'

export function useLineas<T extends object>(lineaVacia: T) {
  const [lineas, setLineas] = useState<T[]>([lineaVacia])

  function cambiar(indice: number, cambios: Partial<T>) {
    setLineas(
      lineas.map((linea, i) => (i === indice ? { ...linea, ...cambios } : linea)),
    )
  }

  function agregar() {
    setLineas([...lineas, lineaVacia])
  }

  function quitar(indice: number) {
    setLineas(lineas.filter((_, i) => i !== indice))
  }

  return { lineas, cambiar, agregar, quitar }
}