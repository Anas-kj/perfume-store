import type { OrderStatus } from '../../types/api'

export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  Pending: ['Paid', 'Cancelled'],
  Paid: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
}

export const STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: '#C08A1E',
  Paid: '#6B4A9E',
  Shipped: '#4F9BD0',
  Delivered: '#0F7345',
  Cancelled: '#CF5F9F',
}
