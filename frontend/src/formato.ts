export function formatearFecha(texto: string | null) {
  return texto ? new Date(texto).toLocaleString('es-AR') : '-'
}

export function formatearTamano(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}