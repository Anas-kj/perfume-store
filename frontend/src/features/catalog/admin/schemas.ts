import { z } from 'zod'
import { CONCENTRATIONS } from '../../../types/api'

const optionalUrl = z
  .string()
  .trim()
  .max(500, 'Use 500 characters or fewer')
  .refine(
    (value) => value === '' || /^(https?:\/\/|\/)\S+$/.test(value),
    'Start with https:// or / (a file in the site’s public folder)',
  )

const name = (max: number) =>
  z.string().trim().min(2, 'Enter at least 2 characters').max(max, `Use ${max} characters or fewer`)

const description = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`)

export const brandSchema = z.object({
  name: name(100),
  country: z.string().trim().max(80, 'Use 80 characters or fewer'),
  logoUrl: optionalUrl,
  description: description(1000),
})

export const categorySchema = z.object({ name: name(100), description: description(1000) })

export const perfumeSchema = z.object({
  name: name(150),
  brandId: z.coerce.number().min(1, 'Choose a brand'),
  categoryId: z.coerce.number().min(1, 'Choose a collection'),
  description: description(2000),
  price: z.coerce
    .number('Enter a price')
    .min(0.01, 'Price must be more than 0')
    .max(100_000, 'Price must be 100,000 or less')
    // The database stores two decimals, so more would be silently rounded.
    .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, 'Use at most 2 decimals'),
  volumeMl: z.coerce
    .number('Enter a size')
    .int('Use a whole number')
    .min(1, 'Size must be at least 1 ml')
    .max(1000, 'Size must be 1000 ml or less'),
  concentration: z.enum(CONCENTRATIONS),
  stockQty: z.coerce
    .number('Enter the stock')
    .int('Use a whole number')
    .min(0, 'Stock cannot be negative')
    .max(100_000, 'Stock must be 100,000 or less'),
  imageUrl: optionalUrl,
  isActive: z.boolean(),
})

/** The API treats a missing value as "none", but validates an empty string. */
export const emptyToNull = <T extends object>(values: T) =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value === '' ? null : value]))
