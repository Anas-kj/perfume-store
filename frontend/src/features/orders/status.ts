import type { OrderStatus } from '../../types/api'

/** Mirrors the state machine in the API's OrderService, which has the final say. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  Pending: ['Paid', 'Cancelled'],
  Paid: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
}

/** Neighbouring slices of the donut stay distinct under common colour-vision deficiencies. */
export const STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: '#C08A1E',
  Paid: '#6B4A9E',
  Shipped: '#4F9BD0',
  Delivered: '#0F7345',
  Cancelled: '#CF5F9F',
}
