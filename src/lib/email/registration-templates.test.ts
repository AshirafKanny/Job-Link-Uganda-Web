import { describe, expect, it } from 'vitest'
import type { Registration } from '@/data/payload/registrations'
import { registrationPaidEmail, registrationSubmittedNotification } from './registration-templates'

const SITE = 'https://www.joblinkuganda.com'
const registration: Registration = {
  id: 7,
  reference: 'JLU-7F3K9Q2M',
  fullName: 'Sarah <b>Namubiru</b>',
  phone: '0772 123456',
  email: 'sarah@example.com',
  reviewStatus: 'submitted',
  messageToCandidate: null,
  submittedAt: '2026-12-20T10:00:00.000Z',
  documents: [{ id: 'a', key: 'k', filename: 'p1.jpg', contentType: 'image/jpeg', size: 1, uploadedAt: '2026-12-20T09:00:00.000Z' }],
  payment: {
    status: 'paid',
    amount: 5000,
    currency: 'UGX',
    attempts: 1,
    merchantReference: 'JLU-7F3K9Q2M-1',
    orderTrackingId: null,
    paidAt: '2026-12-20T08:00:00.000Z',
    confirmationCode: 'ABC123',
    method: 'MTN',
    lastCheckedAt: null,
    receiptEmailedAt: null,
  },
}

describe('registration emails', () => {
  it('receipt carries the reference, amount and private link but no visitor-typed text', () => {
    const email = registrationPaidEmail({ registration, accessUrl: `${SITE}/candidate-registration/access/tok`, siteUrl: SITE })
    expect(email.subject).toContain('JLU-7F3K9Q2M')
    expect(email.text).toContain('UGX 5,000')
    expect(email.html).toContain('/candidate-registration/access/tok')
    expect(email.html).not.toContain('Namubiru')
    expect(email.text).toMatch(/does not guarantee a job/)
  })

  it('team notification escapes the candidate name and links to the admin record', () => {
    const email = registrationSubmittedNotification({ registration, siteUrl: SITE })
    expect(email.html).not.toContain('<b>Namubiru</b>')
    expect(email.html).toContain('&lt;b&gt;')
    expect(email.html).toContain(`${SITE}/admin/collections/candidate-registrations/7`)
  })
})
