export function formatearFecha(texto: string | null) {
  return texto ? new Date(texto).toLocaleString('es-AR') : '-'
}