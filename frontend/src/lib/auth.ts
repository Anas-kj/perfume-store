/**
 * Auth stubs for the design preview.
 *
 * There is no backend wired up yet, so these resolve without sending anything
 * anywhere. Replace the bodies with real API calls when the auth endpoints land.
 */

export type LoginPayload = {
  email: string
  password: string
  remember: boolean
}

export type RegisterPayload = {
  name: string
  email: string
  phone: string
  password: string
  subscribe: boolean
}

export const PREVIEW_NOTICE =
  'Design preview only — connect this form to your auth backend.'

export async function login(_payload: LoginPayload): Promise<void> {
  return Promise.resolve()
}

export async function register(_payload: RegisterPayload): Promise<void> {
  return Promise.resolve()
}
