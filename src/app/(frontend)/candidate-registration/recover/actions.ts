'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { candidateRegistrationEnabled } from '@/config/features'
import { registrationsRepo } from '@/data/payload/registrations'
import { normalizeReference, REFERENCE_PATTERN, samePhone } from '@/lib/candidate-registration/core'
import { rotateAccessToken } from '@/lib/candidate-registration/service'
import { routes } from '@/lib/routes'
import { rateLimit } from '@/lib/security/rate-limit'
import { verifyTurnstile } from '@/lib/security/turnstile'

export type RecoverState = { status: 'idle' } | { status: 'error'; message: string; reference: string; phone: string }

/**
 * Issues a new private link when the reference AND phone number match.
 * Deliberately one generic message for every failure, so the form cannot be
 * used to find out which references exist. The old link stops working.
 */
export async function recoverAccess(_prev: RecoverState, formData: FormData): Promise<RecoverState> {
  const reference = normalizeReference(String(formData.get('reference') ?? ''))
  const phone = String(formData.get('phone') ?? '').trim().slice(0, 30)
  const fail = (message: string): RecoverState => ({ status: 'error', message, reference, phone })
  if (!candidateRegistrationEnabled) return fail('This service is not available at the moment.')

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  if (!rateLimit(`registration-recover:${ip}`, 5, 15 * 60 * 1000).allowed || !rateLimit(`registration-recover-ref:${reference}`, 5, 60 * 60 * 1000).allowed) {
    return fail('Too many attempts. Please wait 15 minutes and try again, or contact us.')
  }
  const token = formData.get('cf-turnstile-response')
  if (!(await verifyTurnstile(typeof token === 'string' ? token : null, ip))) return fail('We could not verify the form submission. Please try again.')

  const notFound = 'We could not find a registration with that reference and phone number. Check both and try again, or contact us.'
  if (!REFERENCE_PATTERN.test(reference)) return fail(notFound)
  const registration = await registrationsRepo.findByReference(reference)
  if (!registration || !samePhone(registration.phone, phone)) return fail(notFound)

  const newToken = await rotateAccessToken(registration)
  redirect(routes.registrationAccess(newToken))
}
