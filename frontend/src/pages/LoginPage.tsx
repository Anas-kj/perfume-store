import { useEffect, useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Logo } from '../components/ui/Logo'
import { ProductVisual } from '../components/ui/ProductVisual'
import { ProviderIcon } from '../components/ui/icons'
import { login, register as registerAccount, PREVIEW_NOTICE } from '../lib/auth'
import { productById } from '../data/products'
import { cn } from '../lib/cn'

type Mode = 'login' | 'register'

const schema = z
  .object({
    mode: z.enum(['login', 'register']),
    name: z.string(),
    email: z
      .string()
      .min(1, 'Email address is required')
      .pipe(z.email('Enter a valid email address')),
    phone: z.string(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    remember: z.boolean(),
    subscribe: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.mode !== 'register') return
    if (!values.name.trim()) {
      ctx.addIssue({ code: 'custom', path: ['name'], message: 'Full name is required' })
    }
    if (!values.phone.trim()) {
      ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Phone number is required' })
    }
  })

type FormValues = z.infer<typeof schema>

const COPY: Record<Mode, { heading: string; subline: string; cta: string }> = {
  login: {
    heading: 'Welcome back',
    subline: 'Log in to view your orders and wishlist.',
    cta: 'Log in',
  },
  register: {
    heading: 'Create an account',
    subline: 'It takes less than a minute.',
    cta: 'Create account',
  },
}

const PANEL_BOTTLE = productById('amber-dusk')

const INPUT_CLASSES =
  'h-[50px] w-full rounded-field border border-line-strong bg-ivory px-4 text-[15px] text-ink outline-none'

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialMode: Mode = searchParams.get('mode') === 'register' ? 'register' : 'login'

  const [mode, setMode] = useState<Mode>(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState<string | null>(null)

  const isRegister = mode === 'register'
  const copy = COPY[mode]

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      mode: initialMode,
      name: '',
      email: '',
      phone: '',
      password: '',
      remember: false,
      subscribe: false,
    },
  })

  // Keep the validation branch and the URL in step with the visible tab.
  useEffect(() => {
    setValue('mode', mode)
  }, [mode, setValue])

  const switchMode = (next: Mode) => {
    if (next === mode) return
    setMode(next)
    setStatus(null)
    reset({
      mode: next,
      name: '',
      email: '',
      phone: '',
      password: '',
      remember: false,
      subscribe: false,
    })
    setSearchParams(next === 'register' ? { mode: 'register' } : {}, { replace: true })
  }

  const onSubmit = async (values: FormValues) => {
    if (values.mode === 'register') {
      await registerAccount({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        subscribe: values.subscribe,
      })
    } else {
      await login({
        email: values.email,
        password: values.password,
        remember: values.remember,
      })
    }
    setStatus(PREVIEW_NOTICE)
  }

  return (
    <div className="flex min-h-screen flex-col-reverse lg:flex-row">
      <aside className="flex flex-1 basis-[480px] flex-col justify-between gap-12 bg-cream px-[6%] py-12">
        <Logo />

        <div className="flex justify-center">
          <div className="grid aspect-square w-full max-w-[360px] place-items-center rounded-full border border-line bg-glow-amber">
            <ProductVisual product={PANEL_BOTTLE} decorative outlined className="max-h-[70%] w-[56%]" />
          </div>
        </div>

        <div className="flex max-w-[460px] flex-col gap-[14px]">
          <h2 className="font-display text-[36px] font-medium leading-tight md:text-[44px]">
            Your scent wardrobe, saved.
          </h2>
          <p className="text-body text-muted">
            Track orders, keep a wishlist and get early access to restocks and members-only
            offers.
          </p>
        </div>
      </aside>

      <main className="flex flex-1 basis-[480px] items-center justify-center bg-white px-[6%] py-12">
        <div className="flex w-full max-w-form flex-col gap-7">
          <Link to="/" className="text-[14px] text-muted hover:text-ink">
            ← Back to store
          </Link>

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[36px] font-medium leading-none md:text-[48px]">
              {copy.heading}
            </h1>
            <p className="text-body text-muted">{copy.subline}</p>
          </div>

          <div
            role="tablist"
            aria-label="Account"
            className="grid grid-cols-2 gap-1 rounded-full bg-track p-1"
          >
            {(['login', 'register'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={mode === tab}
                onClick={() => switchMode(tab)}
                className={cn(
                  'h-11 rounded-full text-[14px] font-semibold transition-colors',
                  mode === tab ? 'bg-ink text-ivory' : 'text-ink',
                )}
              >
                {tab === 'login' ? 'Login' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-[18px]" noValidate>
            <input type="hidden" {...register('mode')} />

            {isRegister && (
              <Field label="Full name" error={errors.name?.message}>
                {(ids) => (
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    className={INPUT_CLASSES}
                    {...ids}
                    {...register('name')}
                  />
                )}
              </Field>
            )}

            <Field label="Email address" error={errors.email?.message}>
              {(ids) => (
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={INPUT_CLASSES}
                  {...ids}
                  {...register('email')}
                />
              )}
            </Field>

            {isRegister && (
              <Field label="Phone number" error={errors.phone?.message}>
                {(ids) => (
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder="+60 12-345 6789"
                    className={INPUT_CLASSES}
                    {...ids}
                    {...register('phone')}
                  />
                )}
              </Field>
            )}

            <Field label="Password" error={errors.password?.message}>
              {(ids) => (
                <div className="relative flex">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder="••••••••"
                    className={cn(INPUT_CLASSES, 'pr-16')}
                    {...ids}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-[3px] h-11 rounded-full px-3 text-[13px] font-semibold text-muted"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              )}
            </Field>

            {!isRegister && (
              <div className="flex flex-wrap items-center justify-between gap-[10px] text-[14px]">
                <label className="flex min-h-[44px] items-center gap-[10px] text-ink">
                  <input
                    type="checkbox"
                    className="h-[18px] w-[18px] accent-ink"
                    {...register('remember')}
                  />
                  Remember me
                </label>
                <a href="#forgot-password" className="font-medium text-gold-text">
                  Forgot password?
                </a>
              </div>
            )}

            {isRegister && (
              <label className="flex items-start gap-[10px] text-[14px] leading-relaxed text-ink">
                <input
                  type="checkbox"
                  className="mt-[2px] h-[18px] w-[18px] accent-ink"
                  {...register('subscribe')}
                />
                Send me news on new arrivals and offers
              </label>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-[54px] w-full rounded-full bg-ink text-[15px] font-semibold text-ivory transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {copy.cta}
            </button>

            {status && (
              <p
                role="status"
                className="rounded-field bg-ivory px-4 py-3 text-[13px] text-ink"
              >
                {status}
              </p>
            )}
          </form>

          <div className="flex items-center gap-[14px] text-[13px] text-muted">
            <span className="h-px flex-1 bg-line-strong" />
            or
            <span className="h-px flex-1 bg-line-strong" />
          </div>

          <button
            type="button"
            className="flex h-[52px] w-full items-center justify-center gap-[10px] rounded-full border border-line-strong bg-white text-[15px] font-medium text-ink"
          >
            <ProviderIcon />
            Continue with Google
          </button>

          <p className="text-center text-[14px] text-muted">
            {isRegister ? 'Already have an account?' : 'New here?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="px-1 py-[10px] font-semibold text-gold-text"
            >
              {isRegister ? 'Log in' : 'Create an account'}
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}

type FieldIds = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }

/** Label + control + inline error, wired together with ids. */
function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: (ids: FieldIds) => React.ReactNode
}) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </label>
      {children({
        id,
        ...(error ? { 'aria-describedby': errorId, 'aria-invalid': true as const } : {}),
      })}
      {error && (
        <p id={errorId} className="text-[13px] text-error">
          {error}
        </p>
      )}
    </div>
  )
}
