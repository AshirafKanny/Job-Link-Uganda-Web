import 'server-only'
import { candidateRegistration } from '@/config/candidate-registration'
import { site } from '@/config/site'
import { registrationsRepo, type Registration } from '@/data/payload/registrations'
import { adminEmail, emailConfigured, sendEmail } from '@/lib/email/send'
import { registrationPaidEmail, registrationSubmittedNotification } from '@/lib/email/registration-templates'
import { getTransactionStatus, pesapalEnvironment, submitOrder } from '@/lib/payments/pesapal'
import { decidePaymentStatus, merchantReferenceFor } from '@/lib/payments/pesapal-status'
import { routes } from '@/lib/routes'
import { generateAccessToken, generateReference, hashAccessToken, splitName } from './core'

/** Absolute link to a candidate's private page. */
export const accessUrl = (token: string) => `${site.url}${routes.registrationAccess(token)}`

/** Creates the record and the private link. The token is returned once and never stored. */
export async function createRegistration(input: { fullName: string; phone: string; email: string | null }) {
  const token = generateAccessToken()
  // A reference collision is astronomically unlikely; retry once on the unique index anyway.
  for (let attempt = 0; ; attempt++) {
    try {
      const registration = await registrationsRepo.create({
        ...input,
        reference: generateReference(),
        amount: candidateRegistration.price,
        currency: candidateRegistration.currency,
        accessTokenHash: hashAccessToken(token),
        environment: pesapalEnvironment(),
      })
      return { registration, token }
    } catch (error) {
      if (attempt >= 1) throw error
    }
  }
}

/** Issues a new private link (the old one stops working). */
export async function rotateAccessToken(registration: Registration): Promise<string> {
  const token = generateAccessToken()
  await registrationsRepo.update(registration.id, { accessTokenHash: hashAccessToken(token) })
  return token
}

/** Creates a Pesapal order for this registration and returns the Pesapal payment page. */
export async function startPayment(registration: Registration, token: string): Promise<string> {
  const attempt = registration.payment.attempts + 1
  const merchantReference = merchantReferenceFor(registration.reference, attempt)
  const { firstName, lastName } = splitName(registration.fullName)
  const order = await submitOrder({
    merchantReference,
    amount: registration.payment.amount,
    currency: registration.payment.currency,
    description: `${candidateRegistration.paymentDescription} (${registration.reference})`,
    // Pesapal appends ?OrderTrackingId=…&OrderMerchantReference=… and the page
    // then confirms the payment with Pesapal directly.
    callbackUrl: accessUrl(token),
    cancellationUrl: accessUrl(token),
    customer: { firstName, lastName, phone: registration.phone, email: registration.email },
  })
  await registrationsRepo.update(registration.id, {
    payment: {
      status: 'pending',
      attempts: attempt,
      merchantReference,
      orderTrackingId: order.orderTrackingId,
      problem: null,
      statusDescription: 'Sent to Pesapal',
    },
  })
  return order.redirectUrl
}

/**
 * Asks Pesapal for the real status of an order and records it. Safe to call
 * repeatedly (the IPN, the callback and page loads all do). The order tracking
 * ID may come from a notification or a redirect, but it is only ever used to
 * ask Pesapal, and the answer must match this registration, amount and currency.
 */
export async function syncPayment(registration: Registration, orderTrackingId?: string | null): Promise<Registration> {
  if (registration.payment.status === 'paid') return registration
  const trackingId = orderTrackingId || registration.payment.orderTrackingId
  if (!trackingId) return registration

  const report = await getTransactionStatus(trackingId)
  const merchantReference = report.merchant_reference ?? ''
  // The order must belong to this registration (any of its payment attempts).
  if (!merchantReference.startsWith(`${registration.reference}-`)) {
    return registrationsRepo.update(registration.id, {
      payment: { problem: 'A status check returned an order for a different registration.', lastCheckedAt: new Date().toISOString() },
    })
  }

  const decision = decidePaymentStatus(report, {
    amount: registration.payment.amount,
    currency: registration.payment.currency,
    merchantReference,
  })
  const now = new Date().toISOString()
  const becamePaid = decision.status === 'paid'

  // A late "failed" report for an older attempt must not overwrite a newer pending one.
  const isCurrentAttempt = trackingId === registration.payment.orderTrackingId
  if (!becamePaid && !isCurrentAttempt) return registration

  const updated = await registrationsRepo.update(registration.id, {
    ...(becamePaid && registration.reviewStatus === 'awaiting-payment' ? { reviewStatus: 'awaiting-form' } : {}),
    payment: {
      status: decision.status,
      orderTrackingId: trackingId,
      merchantReference,
      statusDescription: report.payment_status_description || report.error?.message || null,
      problem: decision.problem,
      lastCheckedAt: now,
      ...(becamePaid
        ? {
            paidAt: now,
            method: report.payment_method ?? null,
            account: report.payment_account ?? null,
            confirmationCode: report.confirmation_code ?? null,
          }
        : {}),
    },
  })
  if (decision.problem) console.error(`[registration] ${registration.reference}: payment not accepted: ${decision.problem}`)
  return updated
}

/**
 * After a payment is confirmed: email the candidate their receipt and private
 * link, once. Called from their private page (which has the link's token in
 * its URL; the database only holds its hash), so an IPN-confirmed payment is
 * emailed the first time the candidate's browser returns from Pesapal.
 */
export async function sendPaidEmailOnce(registration: Registration, token: string): Promise<void> {
  if (registration.payment.status !== 'paid' || registration.payment.receiptEmailedAt) return
  if (!registration.email || !emailConfigured) return
  const result = await sendEmail({
    to: registration.email,
    ...registrationPaidEmail({ registration, accessUrl: accessUrl(token), siteUrl: site.url }),
    replyTo: adminEmail,
    idempotencyKey: `registration-paid-${registration.id}`,
  })
  if (result.ok) {
    await registrationsRepo.update(registration.id, { payment: { receiptEmailedAt: new Date().toISOString() } }).catch(() => {})
  } else if ('error' in result) {
    console.error(`[email] Registration ${registration.reference}: receipt email failed: ${result.error}`)
  }
}

/** The candidate confirms their upload is complete. Staff are told by email. */
export async function submitRegistrationForm(registration: Registration): Promise<Registration> {
  const submittedAt = new Date().toISOString()
  const updated = await registrationsRepo.update(registration.id, { reviewStatus: 'submitted', submittedAt })
  if (emailConfigured && adminEmail) {
    const result = await sendEmail({
      to: adminEmail,
      ...registrationSubmittedNotification({ registration: updated, siteUrl: site.url }),
      replyTo: updated.email,
      idempotencyKey: `registration-submitted-${updated.id}-${submittedAt}`,
    })
    if (!result.ok && 'error' in result) console.error(`[email] Registration ${updated.reference}: team notification failed: ${result.error}`)
  }
  return updated
}

/** Paid and still open for uploads (not yet submitted, or sent back for correction). */
export function canUpload(registration: Registration): boolean {
  return (
    registration.payment.status === 'paid' && ['awaiting-form', 'needs-correction', 'awaiting-payment'].includes(registration.reviewStatus)
  )
}
