'use server'

import { redirect } from 'next/navigation'
import { registrationsRepo } from '@/data/payload/registrations'
import { registrationForToken } from '@/lib/candidate-registration/access'
import { canUpload, startPayment, submitRegistrationForm } from '@/lib/candidate-registration/service'
import { routes } from '@/lib/routes'
import { rateLimit } from '@/lib/security/rate-limit'
import { deleteFile } from '@/lib/storage/private-files'

/**
 * Actions on a candidate's private page. The private link's token is the
 * credential: each action looks the registration up by it again, server-side.
 */

export async function retryPayment(token: string): Promise<void> {
  const registration = await registrationForToken(token)
  if (!registration || registration.payment.status === 'paid') redirect(routes.registrationAccess(token))
  if (!rateLimit(`registration-retry:${registration.id}`, 5, 15 * 60 * 1000).allowed) {
    redirect(`${routes.registrationAccess(token)}?notice=wait`)
  }
  let paymentPage: string
  try {
    paymentPage = await startPayment(registration, token)
  } catch (error) {
    console.error(`[registration] ${registration.reference}: could not restart payment:`, error instanceof Error ? error.message : 'unknown error')
    redirect(`${routes.registrationAccess(token)}?notice=payment-error`)
  }
  redirect(paymentPage)
}

export async function removeUploadedDocument(token: string, documentId: string): Promise<void> {
  const registration = await registrationForToken(token)
  if (registration && canUpload(registration)) {
    const { removedKey } = await registrationsRepo.removeDocument(registration.id, documentId)
    if (removedKey) await deleteFile(removedKey).catch(() => {})
  }
  redirect(routes.registrationAccess(token))
}

export async function submitForm(token: string): Promise<void> {
  const registration = await registrationForToken(token)
  if (registration && canUpload(registration) && registration.documents.length > 0) {
    await submitRegistrationForm(registration)
    redirect(`${routes.registrationAccess(token)}?notice=submitted`)
  }
  redirect(routes.registrationAccess(token))
}
