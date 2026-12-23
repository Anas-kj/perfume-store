import { startTransition } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { useAuth } from '../../features/auth/useAuth'

const TAB = 'flex h-11 items-center rounded-full px-5 text-[14px] font-semibold transition-colors'

type Tab = { label: string; to: string; end?: boolean }

const ACCOUNT_TABS: Tab[] = [
  { label: 'Overview', to: '/account', end: true },
  { label: 'Orders', to: '/account/orders' },
  { label: 'Wishlist', to: '/account/wishlist' },
]

const ADMIN_TABS: Tab[] = [
  { label: 'Dashboard', to: '/admin', end: true },
  { label: 'Orders', to: '/admin/orders' },
  { label: 'Perfumes', to: '/admin/perfumes' },
  { label: 'Brands', to: '/admin/brands' },
  { label: 'Categories', to: '/admin/categories' },
  { label: 'Users', to: '/admin/users' },
]

/** Page frame with the pill tabs shared by the account and admin areas. */
function SectionLayout({ label, tabs }: { label: string; tabs: Tab[] }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="px-[5%] py-10 md:py-14">
      <div className="mx-auto flex max-w-content flex-col gap-10">
        <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 rounded-[28px] bg-track p-1">
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) => cn(TAB, isActive ? 'bg-ink text-ivory' : 'text-ink')}
              >
                {tab.label}
              </NavLink>
            ))}
          </div>
          <button
            type="button"
            className={cn(TAB, 'text-muted hover:text-ink')}
            onClick={() => {
              navigate('/')
              // The router navigates in a transition. Joining it means the route guard never
              // sees "signed out" on this page, which would redirect to login instead.
              startTransition(logout)
            }}
          >
            Log out
          </button>
        </nav>
        <Outlet />
      </div>
    </div>
  )
}

export const AccountLayout = () => <SectionLayout label="Account" tabs={ACCOUNT_TABS} />
export const AdminLayout = () => <SectionLayout label="Administration" tabs={ADMIN_TABS} />
