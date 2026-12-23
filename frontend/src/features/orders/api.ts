import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { OrderDetail, OrderStatus, OrderSummary, PagedResult } from '../../types/api'

export const useMyOrders = () =>
  useQuery({
    queryKey: ['orders', 'mine'],
    queryFn: async () => (await api.get<OrderSummary[]>('/orders')).data,
  })

export const useOrder = (id: string) =>
  useQuery({
    queryKey: ['orders', 'detail', id],
    queryFn: async () => (await api.get<OrderDetail>(`/orders/${encodeURIComponent(id)}`)).data,
  })

export const useAllOrders = (status: string, page: number) =>
  useQuery({
    queryKey: ['orders', 'all', status, page],
    queryFn: async () =>
      (
        await api.get<PagedResult<OrderSummary>>('/orders/all', {
          params: { status: status || undefined, page, pageSize: 12 },
        })
      ).data,
    placeholderData: keepPreviousData,
  })

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      api.put(`/orders/${id}/status`, { status }),
    // Refreshes on failure too: a rejected change usually means the list was out of date.
    // Cancelling returns stock, so the catalogue is stale as well.
    onSettled: () => {
      void queryClient.invalidateQueries()
    },
  })
}
