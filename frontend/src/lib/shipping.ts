export const FREE_SHIPPING_FROM = 300
const STANDARD_FEE = 15

export const MAX_PER_LINE = 50

export const shippingFor = (subtotal: number) =>
  subtotal >= FREE_SHIPPING_FROM ? 0 : STANDARD_FEE
