import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Logo } from '../components/ui/Logo'
import { ProductVisual } from '../components/ui/ProductVisual'
import { Field } from '../components/ui/Field'
import { INPUT_CLASSES } from '../components/ui/styles'
import { useAuth } from '../features/auth/useAuth'
import { applyApiErrors } from '../lib/api'
import { cn } from '../lib/cn'

type Mode = 'login' | 'register'

const schema = z
  .object({
    mode: z.enum(['login', 'register']),
    fullName: z.string(),
    email: z
      .string()
      .min(1, 'Email address is required')
      .pipe(z.email('Enter a valid email address')),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    remember: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.mode !== 'register') return
    const nameLength = values.fullName.trim().length
    if (nameLength < 2 || nameLength > 120) {
      ctx.addIssue({
        code: 'custom',
        path: ['fullName'],
        message: 'Full name must be 2–120 characters',
      })
    }
    if (values.confirmPassword !== values.password) {
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match' })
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

const PANEL_BOTTLE = {
  id: 0,
  name: 'Guidance 46',
  imageUrl: '/products/amouage-guidance-46.webp',
}

const EMPTY_FORM = { fullName: '', email: '', password: '', confirmPassword: '', remember: false }

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialMode: Mode = searchParams.get('mode') === 'register' ? 'register' : 'login'

  const [mode, setMode] = useState<Mode>(initialMode)
  const [showPassword, setShowPassword] = useState(false)

  const { user, login, register: registerAccount } = useAuth()
  const from = (useLocation().state as { from?: string } | null)?.from

  const isRegister = mode === 'register'
  const copy = COPY[mode]

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { mode: initialMode, ...EMPTY_FORM },
  })

  // Keep the validation branch and the URL in step with the visible tab.
  useEffect(() => {
    setValue('mode', mode)
  }, [mode, setValue])

  const switchMode = (next: Mode) => {
    if (next === mode) return
    setMode(next)
    reset({ mode: next, ...EMPTY_FORM })
    setSearchParams(next === 'register' ? { mode: 'register' } : {}, {
      replace: true,
      state: { from },
    })
  }

  const onSubmit = async ({ email, password, ...values }: FormValues) => {
    try {
      if (values.mode === 'register') {
        await registerAccount({ fullName: values.fullName, email, password })
      } else {
        await login({ email, password, remember: values.remember })
      }
    } catch (error) {
      applyApiErrors(error, setError, ['fullName', 'email', 'password'])
    }
  }

  // Covers both a fresh login and opening this page while already signed in.
  if (user) return <Navigate to={from ?? (user.role === 'Admin' ? '/admin' : '/')} replace />

  return (
    <div className="flex min-h-screen flex-col-reverse lg:flex-row">
      <aside className="flex flex-1 basis-[480px] flex-col justify-between gap-12 bg-cream px-[6%] py-12">
        <Logo />

        <div className="flex justify-center">
          <div className="grid aspect-square min-h-0 grid-rows-[minmax(0,1fr)] w-full max-w-[360px] place-items-center rounded-full border border-line bg-glow-amber">
            <ProductVisual product={PANEL_BOTTLE} decorative outlined className="h-[70%] w-[56%]" />
          </div>
        </div>

        <div className="flex max-w-[460px] flex-col gap-[14px]">
          <h2 className="font-display text-[36px] font-medium leading-tight md:text-[44px]">
            Your scent wardrobe, saved.
          </h2>
          <p className="text-body text-muted">
            Track your orders, keep a wishlist and pick up your cart on any device.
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
              <Field label="Full name" error={errors.fullName?.message}>
                {(ids) => (
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    className={INPUT_CLASSES}
                    {...ids}
                    {...register('fullName')}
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
              <label className="flex min-h-[44px] items-center gap-[10px] text-[14px] text-ink">
                <input
                  type="checkbox"
                  className="h-[18px] w-[18px] accent-ink"
                  {...register('remember')}
                />
                Remember me
              </label>
            )}

            {isRegister && (
              <Field label="Confirm password" error={errors.confirmPassword?.message}>
                {(ids) => (
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className={INPUT_CLASSES}
                    {...ids}
                    {...register('confirmPassword')}
                  />
                )}
              </Field>
            )}

            {errors.root && (
              <p role="alert" className="text-[13px] text-error">
                {errors.root.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-[54px] w-full rounded-full bg-ink text-[15px] font-semibold text-ivory transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {copy.cta}
            </button>
          </form>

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
