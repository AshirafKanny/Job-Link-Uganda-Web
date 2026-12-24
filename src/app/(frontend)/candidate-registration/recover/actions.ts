'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { candidateRegistrationEnabled } from '@/config/features'
import { registrationsRepo, type Registration } from '@/data/payload/registrations'
import {
  normalizePaymentCode,
  normalizeReference,
  PAYMENT_CODE_PATTERN,
  REFERENCE_PATTERN,
  samePaymentCode,
  samePhone,
} from '@/lib/candidate-registration/core'
import { rotateAccessToken } from '@/lib/candidate-registration/service'
import { routes } from '@/lib/routes'
import { rateLimit } from '@/lib/security/rate-limit'
import { verifyTurnstile } from '@/lib/security/turnstile'

export type RecoverState = { status: 'idle' } | { status: 'error'; message: string; code: string; phone: string }

/**
 * Issues a new private link when the phone number matches AND either the
 * reference (JLU-…) or the payment's transaction ID (from the Mobile Money SMS
 * or Pesapal receipt) matches. Deliberately one generic message for every
 * failure, so the form cannot be used to find out which references exist.
 * The old link stops working.
 */
export async function recoverAccess(_prev: RecoverState, formData: FormData): Promise<RecoverState> {
  const typed = String(formData.get('code') ?? '').slice(0, 80)
  const phone = String(formData.get('phone') ?? '').trim().slice(0, 30)
  const fail = (message: string): RecoverState => ({ status: 'error', message, code: typed, phone })
  if (!candidateRegistrationEnabled) return fail('This service is not available at the moment.')

  const reference = normalizeReference(typed)
  const isReference = REFERENCE_PATTERN.test(reference)
  const code = normalizePaymentCode(typed)
  const lookupKey = (isReference ? reference : code).toUpperCase()

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  if (!rateLimit(`registration-recover:${ip}`, 5, 15 * 60 * 1000).allowed || !rateLimit(`registration-recover-ref:${lookupKey}`, 5, 60 * 60 * 1000).allowed) {
    return fail('Too many attempts. Please wait 15 minutes and try again, or contact us.')
  }
  const token = formData.get('cf-turnstile-response')
  if (!(await verifyTurnstile(typeof token === 'string' ? token : null, ip))) return fail('We could not verify the form submission. Please try again.')

  const notFound =
    'We could not find a registration with those details. Check the code and the phone number you paid with, and try again, or contact us.'

  let registration: Registration | null = null
  if (isReference) {
    const found = await registrationsRepo.findByReference(reference)
    if (found && samePhone(found.phone, phone)) registration = found
  } else if (PAYMENT_CODE_PATTERN.test(code)) {
    const found = await registrationsRepo.findPaidByConfirmationCode(code)
    registration = found.find((r) => samePaymentCode(r.payment.confirmationCode, code) && samePhone(r.phone, phone)) ?? null
  }
  if (!registration) return fail(notFound)

  const newToken = await rotateAccessToken(registration)
  redirect(routes.registrationAccess(newToken))
}
