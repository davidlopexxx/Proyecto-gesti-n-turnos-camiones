const FORMATO_FECHA = new Intl.DateTimeFormat('es-AR', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export function formatearFecha(texto: string | null) {
  return texto ? FORMATO_FECHA.format(new Date(texto)) : '-'
}

export function formatearTamano(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatearDia(texto: string) {
  const [anio, mes, dia] = texto.split('-')
  return `${dia}/${mes}/${anio}`
}

export function formatearMinutos(minutos: number | null) {
  if (minutos === null) return '-'
  if (minutos < 60) return `${Math.round(minutos)} min`
  return `${(minutos / 60).toFixed(1)} h`
}