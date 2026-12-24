import 'server-only'
import type { CandidateRegistration as Doc } from '@/payload-types'
import type { PaymentStatus } from '@/lib/payments/pesapal-status'
import { getPayloadClient } from './client'

/**
 * Candidate registrations (paid registration form). The collection denies all
 * public access; only this validated server path reads and writes it.
 */

export type ReviewStatus = Doc['reviewStatus']

export type RegistrationDocument = { id: string; key: string; filename: string; contentType: string; size: number; uploadedAt: string }

export type Registration = {
  id: number
  reference: string
  fullName: string
  phone: string
  email: string | null
  reviewStatus: ReviewStatus
  messageToCandidate: string | null
  submittedAt: string | null
  documents: RegistrationDocument[]
  payment: {
    status: PaymentStatus
    amount: number
    currency: string
    attempts: number
    merchantReference: string | null
    orderTrackingId: string | null
    paidAt: string | null
    confirmationCode: string | null
    method: string | null
    lastCheckedAt: string | null
    receiptEmailedAt: string | null
  }
}

const COLLECTION = 'candidate-registrations' as const

function toRegistration(doc: Doc): Registration {
  return {
    id: doc.id,
    reference: doc.reference,
    fullName: doc.fullName,
    phone: doc.phone,
    email: doc.email ?? null,
    reviewStatus: doc.reviewStatus,
    messageToCandidate: doc.messageToCandidate ?? null,
    submittedAt: doc.submittedAt ?? null,
    documents: (doc.documents ?? []).map((d) => ({
      id: d.id ?? '',
      key: d.key,
      filename: d.filename,
      contentType: d.contentType,
      size: d.size,
      uploadedAt: d.uploadedAt,
    })),
    payment: {
      status: doc.payment.status,
      amount: doc.payment.amount,
      currency: doc.payment.currency,
      attempts: doc.payment.attempts ?? 0,
      merchantReference: doc.payment.merchantReference ?? null,
      orderTrackingId: doc.payment.orderTrackingId ?? null,
      paidAt: doc.payment.paidAt ?? null,
      confirmationCode: doc.payment.confirmationCode ?? null,
      method: doc.payment.method ?? null,
      lastCheckedAt: doc.payment.lastCheckedAt ?? null,
      receiptEmailedAt: doc.payment.receiptEmailedAt ?? null,
    },
  }
}

async function findOne(where: Record<string, unknown>): Promise<Registration | null> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: COLLECTION, where: where as never, limit: 1, depth: 0, overrideAccess: true })
  return docs[0] ? toRegistration(docs[0]) : null
}

export const registrationsRepo = {
  async create(input: {
    reference: string
    fullName: string
    phone: string
    email: string | null
    amount: number
    currency: string
    accessTokenHash: string
    environment: string
  }): Promise<Registration> {
    const payload = await getPayloadClient()
    const doc = await payload.create({
      collection: COLLECTION,
      overrideAccess: true,
      data: {
        reference: input.reference,
        fullName: input.fullName,
        phone: input.phone,
        email: input.email,
        consent: true,
        reviewStatus: 'awaiting-payment',
        accessTokenHash: input.accessTokenHash,
        payment: { status: 'pending', amount: input.amount, currency: input.currency, attempts: 0, environment: input.environment },
      },
    })
    return toRegistration(doc)
  },

  findById: (id: number) => findOne({ id: { equals: id } }),
  findByTokenHash: (accessTokenHash: string) => findOne({ accessTokenHash: { equals: accessTokenHash } }),
  findByReference: (reference: string) => findOne({ reference: { equals: reference } }),

  /**
   * Paid registrations whose payment confirmation code matches (as typed, upper
   * or lower case). The caller still checks the phone number.
   */
  async findPaidByConfirmationCode(code: string): Promise<Registration[]> {
    const payload = await getPayloadClient()
    const variants = [...new Set([code, code.toUpperCase(), code.toLowerCase()])]
    const { docs } = await payload.find({
      collection: COLLECTION,
      where: { and: [{ 'payment.status': { equals: 'paid' } }, { 'payment.confirmationCode': { in: variants } }] } as never,
      limit: 5,
      depth: 0,
      overrideAccess: true,
    })
    return docs.map(toRegistration)
  },

  /** An unpaid registration started by this phone number recently, to reuse instead of piling up duplicates. */
  async findRecentUnpaid(phone: string, withinMs: number): Promise<Registration | null> {
    return findOne({
      and: [
        { phone: { equals: phone } },
        { 'payment.status': { in: ['pending', 'failed'] } },
        { createdAt: { greater_than: new Date(Date.now() - withinMs).toISOString() } },
      ],
    })
  },

  async update(id: number, data: Record<string, unknown>): Promise<Registration> {
    const payload = await getPayloadClient()
    const doc = await payload.update({ collection: COLLECTION, id, overrideAccess: true, data: data as never })
    return toRegistration(doc)
  },

  async addDocument(id: number, document: Omit<RegistrationDocument, 'id'>): Promise<Registration> {
    const payload = await getPayloadClient()
    const current = await payload.findByID({ collection: COLLECTION, id, depth: 0, overrideAccess: true })
    const documents = [...(current.documents ?? []), document]
    const doc = await payload.update({ collection: COLLECTION, id, overrideAccess: true, data: { documents } })
    return toRegistration(doc)
  },

  async removeDocument(id: number, documentId: string): Promise<{ registration: Registration; removedKey: string | null }> {
    const payload = await getPayloadClient()
    const current = await payload.findByID({ collection: COLLECTION, id, depth: 0, overrideAccess: true })
    const removed = (current.documents ?? []).find((d) => d.id === documentId)
    const documents = (current.documents ?? []).filter((d) => d.id !== documentId)
    const doc = await payload.update({ collection: COLLECTION, id, overrideAccess: true, data: { documents } })
    return { registration: toRegistration(doc), removedKey: removed?.key ?? null }
  },
}
