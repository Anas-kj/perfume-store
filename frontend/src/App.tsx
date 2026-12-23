import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AccountLayout, AdminLayout } from './components/layout/SectionLayout'
import { StoreLayout } from './components/layout/StoreLayout'
import { Loading } from './components/ui/Feedback'
import CartPage from './features/cart/CartPage'
import CheckoutPage from './features/cart/CheckoutPage'
import WishlistPage from './features/cart/WishlistPage'
import CatalogPage from './features/catalog/CatalogPage'
import PerfumeDetailPage from './features/catalog/PerfumeDetailPage'
import OrderDetailPage from './features/orders/OrderDetailPage'
import OrderHistoryPage from './features/orders/OrderHistoryPage'
import { NotFoundPage } from './pages/ErrorPages'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import { AdminRoute, ProtectedRoute } from './routes/guards'
import { ScrollManager } from './routes/ScrollManager'

// Charts and admin tools are large and most visitors never open them.
const CustomerDashboard = lazy(() => import('./features/dashboard/CustomerDashboard'))
const AdminDashboard = lazy(() => import('./features/dashboard/AdminDashboard'))
const OrdersAdmin = lazy(() => import('./features/orders/OrdersAdmin'))
const PerfumesAdmin = lazy(() => import('./features/catalog/admin/PerfumesAdmin'))
const BrandsAdmin = lazy(() => import('./features/catalog/admin/BrandsAdmin'))
const CategoriesAdmin = lazy(() => import('./features/catalog/admin/CategoriesAdmin'))
const UsersAdmin = lazy(() => import('./features/admin/UsersAdmin'))

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <ScrollManager />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<StoreLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/perfumes" element={<CatalogPage />} />
          <Route path="/perfumes/:slug" element={<PerfumeDetailPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/account" element={<AccountLayout />}>
              <Route index element={<CustomerDashboard />} />
              <Route path="orders" element={<OrderHistoryPage />} />
              <Route path="orders/:id" element={<OrderDetailPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
            </Route>
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="orders" element={<OrdersAdmin />} />
                <Route path="orders/:id" element={<OrderDetailPage admin />} />
                <Route path="perfumes" element={<PerfumesAdmin />} />
                <Route path="brands" element={<BrandsAdmin />} />
                <Route path="categories" element={<CategoriesAdmin />} />
                <Route path="users" element={<UsersAdmin />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
