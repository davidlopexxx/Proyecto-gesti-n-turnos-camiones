import { useMutation, useQueryClient } from '@tanstack/react-query'

export function useAccionRemito(remitoId: number) {
  const clienteConsultas = useQueryClient()

  return useMutation({
    mutationFn: (pedido: () => Promise<unknown>) => pedido(),
    onSuccess: async () => {
      await clienteConsultas.invalidateQueries({
        queryKey: ['remito', remitoId],
      })
      await clienteConsultas.invalidateQueries({ queryKey: ['remitos'] })
    },
  })
}