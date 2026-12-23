import { Link } from 'react-router-dom'
import { Logo } from '../ui/Logo'

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'All perfumes', to: '/perfumes' },
      { label: 'Collections', to: '/#collections' },
      { label: 'Our brands', to: '/#brands' },
      { label: 'About us', to: '/#about' },
    ],
  },
  {
    title: 'Customer service',
    links: [
      { label: 'Your orders', to: '/account/orders' },
      { label: 'Your wishlist', to: '/account/wishlist' },
      { label: 'Your account', to: '/account' },
    ],
  },
]

const COLUMN_TITLE = 'text-[12px] uppercase tracking-column text-subtle'

export function Footer() {
  return (
    <footer id="contact" className="border-t border-line bg-white px-[5%] pb-8 pt-16">
      <div className="mx-auto flex max-w-content flex-col gap-12">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="flex max-w-intro flex-1 basis-[320px] flex-col gap-4">
            <Logo />
            <p className="text-[14px] leading-relaxed text-muted">
              Fine perfumes from the world’s great houses, sent across Malaysia.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-3 text-[14px]">
              <span className={COLUMN_TITLE}>{column.title}</span>
              {column.links.map((link) => (
                <Link key={link.label} to={link.to} className="text-ink hover:text-gold-text">
                  {link.label}
                </Link>
              ))}
            </div>
          ))}

          <div className="flex max-w-[240px] flex-col gap-3 text-[14px] text-muted">
            <span className={COLUMN_TITLE}>Visit us</span>
            <span>1 Jalan Contoh, 50000 Kuala Lumpur</span>
            <span>+60 3-0000 0000</span>
            <span>hello@maisonsaffra.example</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-6 text-[13px] text-subtle">
          <span>© 2026 Maison Saffra. All rights reserved.</span>
          <span>Privacy · Terms · Instagram · TikTok · WhatsApp</span>
        </div>
      </div>
    </footer>
  )
}
