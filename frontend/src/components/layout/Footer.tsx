import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../ui/Logo'
import { Button } from '../ui/Button'

const COMPANY = [
  { label: 'About us', href: '#about' },
  { label: 'Our stores', href: '#contact' },
  { label: 'Blog', href: '#contact' },
  { label: 'Contact', href: '#contact' },
]

const CUSTOMER_SERVICE = [
  { label: 'Shipping', href: '#contact' },
  { label: 'Returns', href: '#contact' },
  { label: 'Your orders', href: '#contact' },
  { label: 'Your account', to: '/login' },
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
              Join our list for new arrivals, restocks and members-only offers.
            </p>
            <NewsletterForm />
          </div>

          <div className="flex flex-col gap-3 text-[14px]">
            <span className={COLUMN_TITLE}>Company</span>
            {COMPANY.map((link) => (
              <a key={link.label} href={link.href} className="text-ink hover:text-gold-text">
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3 text-[14px]">
            <span className={COLUMN_TITLE}>Customer service</span>
            {CUSTOMER_SERVICE.map((link) =>
              link.to ? (
                <Link key={link.label} to={link.to} className="text-ink hover:text-gold-text">
                  {link.label}
                </Link>
              ) : (
                <a key={link.label} href={link.href} className="text-ink hover:text-gold-text">
                  {link.label}
                </a>
              ),
            )}
          </div>

          <div className="flex max-w-[240px] flex-col gap-3 text-[14px] text-muted">
            <span className={COLUMN_TITLE}>Visit us</span>
            <span>[Store address]</span>
            <span>[Phone number]</span>
            <span>[Email address]</span>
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

function NewsletterForm() {
  const [signedUp, setSignedUp] = useState(false)

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        setSignedUp(true)
      }}
    >
      <div className="flex flex-wrap gap-2">
        <label className="flex flex-1 basis-[200px]">
          <span className="sr-only">Email address</span>
          <input
            type="email"
            required
            placeholder="Your email address"
            autoComplete="email"
            className="h-12 w-full rounded-full border border-line-strong bg-ivory px-4 text-[14px] text-ink outline-none"
          />
        </label>
        <Button type="submit" size="md">
          Sign up
        </Button>
      </div>
      {signedUp && (
        <p role="status" className="text-[13px] text-gold-text">
          Thanks — you&rsquo;re on the list
        </p>
      )}
    </form>
  )
}
