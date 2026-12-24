/**
 * Pure interpretation of Pesapal API 3.0 transaction statuses (no I/O, unit-tested).
 * https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/gettransactionstatus
 */

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'reversed'

/** The fields of GetTransactionStatus this site relies on. */
export type PesapalTransactionStatus = {
  payment_method?: string | null
  amount?: number | null
  created_date?: string | null
  confirmation_code?: string | null
  payment_status_description?: string | null
  description?: string | null
  payment_account?: string | null
  /** 0 INVALID, 1 COMPLETED, 2 FAILED, 3 REVERSED. */
  status_code?: number | null
  merchant_reference?: string | null
  currency?: string | null
  error?: { error_type?: string | null; code?: string | null; message?: string | null } | null
  status?: string | null
}

export type StatusDecision = {
  status: PaymentStatus
  /** Why a COMPLETED report was not accepted, if it was not. */
  problem: string | null
}

/**
 * Decides what a status report means for an order of `expected` amount.
 *
 * Status code 0 ("INVALID") is what Pesapal reports while the customer has not
 * finished paying, so it stays pending rather than failing the order. A
 * COMPLETED report is only accepted when the amount, currency and merchant
 * reference match what was ordered: never trust a payment for less than the price.
 */
export function decidePaymentStatus(
  report: PesapalTransactionStatus,
  expected: { amount: number; currency: string; merchantReference: string },
): StatusDecision {
  switch (report.status_code) {
    case 1: {
      if (report.merchant_reference !== expected.merchantReference) {
        return { status: 'pending', problem: 'Pesapal reported a different merchant reference.' }
      }
      if (String(report.currency ?? '').toUpperCase() !== expected.currency.toUpperCase()) {
        return { status: 'pending', problem: `Paid in ${report.currency ?? 'an unknown currency'}, expected ${expected.currency}.` }
      }
      if (typeof report.amount !== 'number' || report.amount + 1e-9 < expected.amount) {
        return { status: 'pending', problem: `Paid ${report.amount ?? 'an unknown amount'}, expected ${expected.amount}.` }
      }
      return { status: 'paid', problem: null }
    }
    case 2:
      return { status: 'failed', problem: null }
    case 3:
      return { status: 'reversed', problem: null }
    default:
      return { status: 'pending', problem: null }
  }
}

/**
 * Merchant references are "<registration reference>-<attempt>", e.g. "JLU-7F3K9Q2M-1",
 * so a late notification for an earlier attempt still finds its registration.
 */
export function merchantReferenceFor(reference: string, attempt: number): string {
  return `${reference}-${attempt}`
}

export function registrationReferenceFrom(merchantReference: string): string | null {
  const match = /^(JLU-[A-Z0-9]{8})-\d{1,3}$/.exec(merchantReference.trim())
  return match?.[1] ?? null
}
