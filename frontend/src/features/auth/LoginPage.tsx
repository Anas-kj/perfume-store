import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Field } from '../../components/ui/Field'
import { FormError } from '../../components/ui/FormError'
import { INPUT_CLASSES } from '../../components/ui/styles'
import { applyApiErrors } from '../../lib/api'
import { cn } from '../../lib/cn'
import { AuthAside } from './AuthAside'
import { authSchema, type AuthFormValues, type AuthMode } from './schema'
import { useAuth } from './useAuth'

const COPY: Record<AuthMode, { heading: string; subline: string; cta: string }> = {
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

const EMPTY_FORM = { fullName: '', email: '', password: '', confirmPassword: '', remember: false }

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialMode: AuthMode = searchParams.get('mode') === 'register' ? 'register' : 'login'

  const [mode, setMode] = useState<AuthMode>(initialMode)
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
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { mode: initialMode, ...EMPTY_FORM },
  })

  useEffect(() => {
    setValue('mode', mode)
  }, [mode, setValue])

  const switchMode = (next: AuthMode) => {
    if (next === mode) return
    setMode(next)
    reset({ mode: next, ...EMPTY_FORM })
    setSearchParams(next === 'register' ? { mode: 'register' } : {}, {
      replace: true,
      state: { from },
    })
  }

  const onSubmit = async ({ email, password, ...values }: AuthFormValues) => {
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

  if (user) return <Navigate to={from ?? (user.role === 'Admin' ? '/admin' : '/')} replace />

  return (
    <div className="flex min-h-screen flex-col-reverse lg:flex-row">
      <AuthAside />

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

            <FormError message={errors.root?.message} />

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
