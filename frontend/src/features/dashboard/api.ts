import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { AdminDashboard, CustomerDashboard } from '../../types/api'

export const useCustomerDashboard = () =>
  useQuery({
    queryKey: ['dashboard', 'customer'],
    queryFn: async () => (await api.get<CustomerDashboard>('/dashboard/customer')).data,
  })

export const useAdminDashboard = () =>
  useQuery({
    queryKey: ['dashboard', 'admin'],
    queryFn: async () => (await api.get<AdminDashboard>('/dashboard/admin')).data,
  })
