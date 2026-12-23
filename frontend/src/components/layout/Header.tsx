import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../ui/Logo'
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from '../ui/icons'
import { cn } from '../../lib/cn'
import { firstName } from '../../lib/format'
import { useAuth } from '../../features/auth/useAuth'
import { useCart } from '../../features/cart/api'
import { CartDrawer } from '../../features/cart/CartDrawer'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/perfumes' },
  { label: 'Collections', to: '/#collections' },
  { label: 'Our brands', to: '/#brands' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '#contact' },
]

const ICON_BUTTON = 'grid h-11 w-11 place-items-center rounded-full'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const { user, isAdmin } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const itemCount = useCart().data?.totalQuantity ?? 0

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <header className="border-b border-line bg-white px-[5%]">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-5 py-[18px]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className={cn(ICON_BUTTON, 'text-ink md:hidden')}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon />
          </button>
          <Logo />
        </div>

        <nav aria-label="Main" className="hidden flex-wrap gap-[22px] text-[14px] md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              aria-current={link.to === pathname ? 'page' : undefined}
              className={cn(
                'py-2 transition-colors hover:text-ink',
                link.to === pathname ? 'font-medium text-ink' : 'text-muted',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex w-full flex-wrap items-center justify-between gap-[10px] md:w-auto md:justify-end">
          <SearchField />

          <Link
            to="/account/wishlist"
            aria-label="Wishlist"
            className={cn(ICON_BUTTON, 'text-ink')}
          >
            <HeartIcon />
          </Link>

          <Link
            to={!user ? '/login' : isAdmin ? '/admin' : '/account'}
            className="flex h-11 items-center gap-2 px-[6px] text-[14px] text-ink"
          >
            <UserIcon />
            <span className="sr-only sm:not-sr-only">
              {!user ? 'Login / Register' : isAdmin ? 'Admin' : firstName(user.fullName)}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => (user ? setCartOpen(true) : navigate('/login', { state: { from: '/cart' } }))}
            aria-label={`Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            className={cn(ICON_BUTTON, 'relative bg-gold-soft text-ink')}
          >
            <BagIcon />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-semibold text-ivory">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
      {cartOpen && user && <CartDrawer onClose={() => setCartOpen(false)} />}
    </header>
  )
}

function SearchField() {
  const navigate = useNavigate()

  return (
    <form
      role="search"
      className="w-full sm:w-auto"
      onSubmit={(event) => {
        event.preventDefault()
        const term = String(new FormData(event.currentTarget).get('q')).trim()
        event.currentTarget.reset()
        navigate(term ? `/perfumes?q=${encodeURIComponent(term)}` : '/perfumes')
      }}
    >
      <label className="flex h-10 items-center gap-2 rounded-full border border-line-strong bg-ivory px-[14px]">
        <SearchIcon size={16} className="text-muted" />
        <span className="sr-only">Search products</span>
        <input
          type="search"
          name="q"
          placeholder="I'm looking for…"
          className="w-full bg-transparent text-[13px] text-ink outline-none sm:w-[120px]"
        />
      </label>
    </form>
  )
}

function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation()
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/40"
      />
      <div
        id="mobile-nav"
        className="absolute inset-y-0 left-0 flex w-[82%] max-w-[320px] flex-col gap-8 bg-white p-6 shadow-[0_0_40px_rgba(0,0,0,0.08)]"
      >
        <div className="flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className={cn(ICON_BUTTON, 'text-ink')}
          >
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Main" className="flex flex-col">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={onClose}
              aria-current={link.to === pathname ? 'page' : undefined}
              className={cn(
                'flex min-h-[44px] items-center border-b border-line text-[15px]',
                link.to === pathname ? 'font-medium text-ink' : 'text-muted',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
