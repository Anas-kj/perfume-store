export type Brand = {
  name: string
  /** File in `public/brands/`. Empty until the official logo file is added. */
  logoSrc: string
  href: string
}

export const brands: Brand[] = [
  { name: '[Brand 1]', logoSrc: '', href: '#brands' },
  { name: '[Brand 2]', logoSrc: '', href: '#brands' },
  { name: '[Brand 3]', logoSrc: '', href: '#brands' },
  { name: '[Brand 4]', logoSrc: '', href: '#brands' },
  { name: '[Brand 5]', logoSrc: '', href: '#brands' },
  { name: '[Brand 6]', logoSrc: '', href: '#brands' },
]
