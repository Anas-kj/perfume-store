import type { Config } from 'tailwindcss'

/**
 * Maison Saffra design tokens.
 * Components reference these names — never raw hex values.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF8F3',
        cream: '#F6EEE2',
        sand: '#EFE4D0',
        ink: '#2A2420',
        muted: '#6E6458',
        subtle: '#7A6F62',
        line: { DEFAULT: '#E8DFD1', strong: '#DDD2C1' },
        outline: '#CDBFA8',
        gold: { DEFAULT: '#B08A45', text: '#8A6A2E', soft: '#E3CB9A' },
        promo: {
          gold: '#EFE0C2',
          'gold-ink': '#6B5220',
          rose: '#F2E4E4',
          'rose-ink': '#7E3A48',
        },
        error: '#9B2C2C',
        // Bottle illustration parts (applied as SVG fill/stroke utilities).
        bottle: { cap: '#C9A45C', collar: '#A9853F' },
        // Segmented tab track on the login page.
        track: '#F3ECE0',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        eyebrow: ['12px', { lineHeight: '1.2', letterSpacing: '0.32em' }],
        h1: ['84px', { lineHeight: '0.98' }],
        'h1-sm': ['48px', { lineHeight: '1' }],
        h2: ['52px', { lineHeight: '1.05' }],
        'h2-sm': ['36px', { lineHeight: '1.08' }],
        card: ['24px', { lineHeight: '1.2' }],
        body: ['15px', { lineHeight: '1.65' }],
        'body-lg': ['17px', { lineHeight: '1.65' }],
      },
      letterSpacing: {
        logo: '0.18em',
        maison: '0.3em',
        eyebrow: '0.32em',
        column: '0.2em',
        tag: '0.08em',
      },
      spacing: {
        section: '88px',
        strip: '56px',
        panel: '56px',
      },
      borderRadius: {
        card: '16px',
        tile: '20px',
        panel: '24px',
        brand: '14px',
        field: '12px',
      },
      maxWidth: {
        content: '1280px',
        copy: '470px',
        intro: '420px',
        form: '420px',
      },
      backgroundImage: {
        'glow-amber':
          'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F7EEDF 55%, #EADCC4 100%)',
        'glow-violet': 'radial-gradient(circle at 50% 40%, #FFFFFF 0%, #EEE6F1 70%)',
      },
    },
  },
  plugins: [],
} satisfies Config
