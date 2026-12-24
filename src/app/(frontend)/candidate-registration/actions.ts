'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { candidateRegistrationEnabled } from '@/config/features'
import { checkoutFieldErrors, checkoutSchema, readCheckoutValues, type CheckoutFields, type CheckoutState } from '@/lib/candidate-registration/core'
import { createRegistration, startPayment } from '@/lib/candidate-registration/service'
import { pesapalConfigured } from '@/lib/payments/pesapal'
import { rateLimit } from '@/lib/security/rate-limit'
import { verifyTurnstile } from '@/lib/security/turnstile'

/** Minimum time a person takes to fill the form; faster submissions are treated as bots. */
const MIN_FILL_TIME_MS = 2500

/** Saves the candidate's details, creates a Pesapal order and sends them to Pesapal to pay. */
export async function startRegistrationCheckout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const values = readCheckoutValues(formData)
  const fail = (message: string, fieldErrors: Partial<Record<CheckoutFields, string>> = {}): CheckoutState => ({
    status: 'error',
    message,
    fieldErrors,
    values,
  })

  if (!candidateRegistrationEnabled || !pesapalConfigured()) {
    return fail('Online payment for the registration form is not available at the moment. Please contact us or visit our office.')
  }

  // Spam traps. Nothing is stored and no order is created.
  const honeypot = formData.get('company_website')
  const startedAt = Number(formData.get('startedAt'))
  if ((typeof honeypot === 'string' && honeypot.length > 0) || (startedAt > 0 && Date.now() - startedAt < MIN_FILL_TIME_MS)) {
    return fail('Please try again.')
  }

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  if (!rateLimit(`registration-checkout:${ip}`, 6, 15 * 60 * 1000).allowed) {
    return fail('You have started several payments in a short time. Please wait a few minutes and try again.')
  }

  const token = formData.get('cf-turnstile-response')
  if (!(await verifyTurnstile(typeof token === 'string' ? token : null, ip))) {
    return fail('We could not verify the form submission. Please try again.')
  }

  const parsed = checkoutSchema.safeParse(values)
  if (!parsed.success) return fail('Please check the highlighted fields.', checkoutFieldErrors(parsed.error.issues))

  let paymentPage: string
  try {
    const { registration, token: accessToken } = await createRegistration({
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email,
    })
    paymentPage = await startPayment(registration, accessToken)
  } catch (error) {
    // The reason only (e.g. "Pesapal returned HTTP 401"), never the visitor's details.
    console.error('[registration] Could not start checkout:', error instanceof Error ? error.message : 'unknown error')
    return fail('We could not connect to the payment service just now. Please try again in a few minutes.')
  }

  // Outside try/catch: redirect() works by throwing.
  redirect(paymentPage)
}
