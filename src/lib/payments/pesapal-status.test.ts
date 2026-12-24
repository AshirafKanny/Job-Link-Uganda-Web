import { describe, expect, it } from 'vitest'
import { decidePaymentStatus, merchantReferenceFor, registrationReferenceFrom } from './pesapal-status'

const expected = { amount: 5000, currency: 'UGX', merchantReference: 'JLU-7F3K9Q2M-1' }
const completed = { status_code: 1, amount: 5000, currency: 'UGX', merchant_reference: 'JLU-7F3K9Q2M-1' }

describe('decidePaymentStatus', () => {
  it('accepts a completed payment that matches the order', () => {
    expect(decidePaymentStatus(completed, expected)).toEqual({ status: 'paid', problem: null })
  })

  it('accepts an overpayment', () => {
    expect(decidePaymentStatus({ ...completed, amount: 5500 }, expected).status).toBe('paid')
  })

  it('never accepts a completed payment for less than the price', () => {
    const decision = decidePaymentStatus({ ...completed, amount: 500 }, expected)
    expect(decision.status).toBe('pending')
    expect(decision.problem).toMatch(/500/)
  })

  it('rejects a different currency or merchant reference', () => {
    expect(decidePaymentStatus({ ...completed, currency: 'KES' }, expected).status).toBe('pending')
    expect(decidePaymentStatus({ ...completed, merchant_reference: 'JLU-OTHER000-1' }, expected).status).toBe('pending')
  })

  it('treats a missing amount as unpaid', () => {
    expect(decidePaymentStatus({ ...completed, amount: null }, expected).status).toBe('pending')
  })

  it('maps failed and reversed', () => {
    expect(decidePaymentStatus({ status_code: 2 }, expected).status).toBe('failed')
    expect(decidePaymentStatus({ status_code: 3 }, expected).status).toBe('reversed')
  })

  it('keeps INVALID (not yet paid) and error bodies pending', () => {
    expect(decidePaymentStatus({ status_code: 0, payment_status_description: 'INVALID' }, expected)).toEqual({ status: 'pending', problem: null })
    expect(decidePaymentStatus({ error: { code: 'payment_details_not_found', message: 'Pending Payment' } }, expected).status).toBe('pending')
  })
})

describe('merchant references', () => {
  it('round-trips the registration reference', () => {
    expect(registrationReferenceFrom(merchantReferenceFor('JLU-7F3K9Q2M', 3))).toBe('JLU-7F3K9Q2M')
  })

  it('rejects anything else', () => {
    for (const bad of ['', 'JLU-7F3K9Q2M', 'ORDER-123', 'JLU-7F3K9Q2M-1; DROP', 'JLU-short-1']) {
      expect(registrationReferenceFrom(bad)).toBeNull()
    }
  })
})
