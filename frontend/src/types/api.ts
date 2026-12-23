/** Request/response contract shared by every feature. Mirrors the API's DTOs. */

export type Role = 'Admin' | 'Customer'

export type User = {
  id: number
  email: string
  fullName: string
  role: Role
  createdAt: string
}

export type UserListItem = User & { orderCount: number; totalSpent: number }

export type AuthResponse = { token: string; expiresAt: string; user: User }

export type PagedResult<T> = {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
}

export type Brand = {
  id: number
  name: string
  slug: string
  country: string | null
  logoUrl: string | null
  description: string | null
  perfumeCount: number
}

export type Category = {
  id: number
  name: string
  slug: string
  description: string | null
  perfumeCount: number
}

export const CONCENTRATIONS = [
  'EauDeToilette',
  'EauDeParfum',
  'Parfum',
  'Attar',
  'Oil',
] as const
export type Concentration = (typeof CONCENTRATIONS)[number]

export type Perfume = {
  id: number
  name: string
  slug: string
  brandId: number
  brandName: string
  categoryId: number
  categoryName: string
  price: number
  volumeMl: number
  concentration: Concentration
  stockQty: number
  imageUrl: string | null
  isActive: boolean
  averageRating: number
  reviewCount: number
}

export type PerfumeDetail = Perfume & {
  description: string | null
  brandCountry: string | null
  createdAt: string
}

export type Review = {
  id: number
  perfumeId: number
  userId: number
  userName: string
  rating: number
  comment: string | null
  createdAt: string
}

export type CartItem = {
  id: number
  perfumeId: number
  perfumeName: string
  perfumeSlug: string
  brandName: string
  imageUrl: string | null
  unitPrice: number
  volumeMl: number
  quantity: number
  stockQty: number
  lineTotal: number
}

export type Cart = { items: CartItem[]; totalQuantity: number; subtotal: number }

export type WishlistItem = {
  id: number
  perfumeId: number
  perfumeName: string
  perfumeSlug: string
  brandName: string
  imageUrl: string | null
  price: number
  stockQty: number
  createdAt: string
}

export const ORDER_STATUSES = ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type RecentOrder = {
  id: number
  orderNumber: string
  status: OrderStatus
  total: number
  placedAt: string
  customerName: string
}

export type OrderSummary = RecentOrder & { itemCount: number; customerEmail: string }

export type OrderItem = {
  id: number
  perfumeId: number
  perfumeName: string
  perfumeSlug: string
  brandName: string
  imageUrl: string | null
  unitPrice: number
  quantity: number
  lineTotal: number
}

export type OrderDetail = OrderSummary & {
  subtotal: number
  shippingFee: number
  shippingAddress: string
  items: OrderItem[]
}

export type MonthlyPoint = { month: string; label: string; value: number; orderCount: number }
export type StatusSlice = { status: OrderStatus; count: number }
export type TopPerfume = {
  perfumeId: number
  name: string
  brandName: string
  unitsSold: number
  revenue: number
}
export type LowStock = { perfumeId: number; name: string; brandName: string; stockQty: number }

export type CustomerDashboard = {
  totalOrders: number
  totalSpent: number
  wishlistCount: number
  cartCount: number
  spendByMonth: MonthlyPoint[]
  recentOrders: RecentOrder[]
}

export type AdminDashboard = {
  revenueThisMonth: number
  revenueAllTime: number
  totalOrders: number
  totalCustomers: number
  activePerfumes: number
  revenueByMonth: MonthlyPoint[]
  ordersByStatus: StatusSlice[]
  topPerfumes: TopPerfume[]
  lowStock: LowStock[]
  recentOrders: RecentOrder[]
}
