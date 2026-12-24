import { z } from 'zod'

export const authSchema = z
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

export type AuthFormValues = z.infer<typeof authSchema>
export type AuthMode = AuthFormValues['mode']
