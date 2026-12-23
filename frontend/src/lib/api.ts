import axios from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { loadSession } from './session'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5282/api',
})

api.interceptors.request.use((config) => {
  const session = loadSession()
  if (session) config.headers.Authorization = `Bearer ${session.token}`
  return config
})

/** Runs `handler` whenever the API rejects the token. Returns an unsubscribe function. */
export function onUnauthorized(handler: () => void) {
  const id = api.interceptors.response.use(undefined, (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) handler()
    return Promise.reject(error)
  })
  return () => api.interceptors.response.eject(id)
}

type ProblemDetails = { detail?: string; errors?: Record<string, string[]> }

export type ApiError = {
  status?: number
  message: string
  fieldErrors: Record<string, string>
}

/** Flattens the API's ProblemDetails responses into one predictable shape. */
export function normalizeApiError(error: unknown): ApiError {
  if (!axios.isAxiosError<ProblemDetails>(error)) {
    return { message: 'Something went wrong. Please try again.', fieldErrors: {} }
  }
  if (!error.response) {
    return { message: 'We could not reach the store. Check your connection and try again.', fieldErrors: {} }
  }

  const { status, data } = error.response
  const fieldErrors = Object.fromEntries(
    Object.entries(data?.errors ?? {}).map(([field, messages]) => [field, messages[0]]),
  )
  const message =
    Object.values(fieldErrors)[0] ?? data?.detail ?? 'Something went wrong. Please try again.'
  return { status, message, fieldErrors }
}

export const errorMessage = (error: unknown) => normalizeApiError(error).message

/** Shows server-side errors under the inputs that caused them, or on the form as a whole. */
export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) {
  const { message, fieldErrors } = normalizeApiError(error)
  const known = fields.filter((field) => fieldErrors[field])
  for (const field of known) setError(field, { message: fieldErrors[field] })
  if (known.length === 0) setError('root', { message })
}
