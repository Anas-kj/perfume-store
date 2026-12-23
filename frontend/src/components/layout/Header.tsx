import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../ui/Logo'
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from '../ui/icons'
import { cn } from '../../lib/cn'

const NAV_LINKS = [
  { label: 'Home', href: '#top', active: true },
  { label: 'Collections', href: '#collections' },
  { label: 'Our brands', href: '#brands' },
  { label: 'Best sellers', href: '#bestsellers' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

const ICON_BUTTON = 'grid h-11 w-11 place-items-center rounded-full'

export function Header() {
  const [language, setLanguage] = useState<'EN' | 'BM'>('EN')
  const [menuOpen, setMenuOpen] = useState(false)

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
            <a
              key={link.label}
              href={link.href}
              aria-current={link.active ? 'page' : undefined}
              className={cn(
                'py-2 transition-colors hover:text-ink',
                link.active ? 'font-medium text-ink' : 'text-muted',
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex w-full flex-wrap items-center justify-between gap-[10px] md:w-auto md:justify-end">
          <SearchField />

          <button
            type="button"
            onClick={() => setLanguage((current) => (current === 'EN' ? 'BM' : 'EN'))}
            aria-label={`Language: ${language}. Switch to ${language === 'EN' ? 'BM' : 'EN'}`}
            className="h-10 min-w-[52px] rounded-full border border-line-strong bg-white px-3 text-[12px] font-semibold text-ink"
          >
            {language}
          </button>

          <a href="#wishlist" aria-label="Wishlist" className={cn(ICON_BUTTON, 'text-ink')}>
            <HeartIcon />
          </a>

          <Link
            to="/login"
            className="flex h-11 items-center gap-2 px-[6px] text-[14px] text-ink"
          >
            <UserIcon />
            <span className="hidden sm:inline">Login / Register</span>
            <span className="sr-only sm:hidden">Login / Register</span>
          </Link>

          <a
            href="#cart"
            aria-label="Cart, 0 items"
            className={cn(ICON_BUTTON, 'bg-gold-soft text-ink')}
          >
            <BagIcon />
          </a>
        </div>
      </div>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  )
}

function SearchField() {
  return (
    <label className="flex h-10 w-full items-center gap-2 rounded-full border border-line-strong bg-ivory px-[14px] sm:w-auto">
      <SearchIcon size={16} className="text-muted" />
      <span className="sr-only">Search products</span>
      <input
        type="search"
        placeholder="I'm looking for…"
        className="w-full bg-transparent text-[13px] text-ink outline-none sm:w-[120px]"
      />
    </label>
  )
}

function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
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
            <a
              key={link.label}
              href={link.href}
              onClick={onClose}
              aria-current={link.active ? 'page' : undefined}
              className={cn(
                'flex min-h-[44px] items-center border-b border-line text-[15px]',
                link.active ? 'font-medium text-ink' : 'text-muted',
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  )
}
