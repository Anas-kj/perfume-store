/** Shown before checkout. The API's OrderService holds the rule that is actually charged. */
export const FREE_SHIPPING_FROM = 300
const STANDARD_FEE = 15

/** Largest quantity the API accepts for one cart line. */
export const MAX_PER_LINE = 50

export const shippingFor = (subtotal: number) =>
  subtotal >= FREE_SHIPPING_FROM ? 0 : STANDARD_FEE
