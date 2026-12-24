import 'server-only'
import { site } from '@/config/site'
import type { PesapalTransactionStatus } from './pesapal-status'

/**
 * Pesapal API 3.0 (JSON) client. Plain fetch, no SDK.
 * Docs: https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/api-reference
 *
 * Configuration (server-only, never NEXT_PUBLIC_*):
 *   PESAPAL_ENV              "sandbox" (default) or "live"
 *   PESAPAL_CONSUMER_KEY     From the Pesapal merchant dashboard
 *   PESAPAL_CONSUMER_SECRET  From the Pesapal merchant dashboard. Secret.
 *   PESAPAL_IPN_ID           Optional. The notification ID of a registered IPN URL.
 *                            When empty, this site registers its own IPN URL
 *                            (/payments/pesapal/ipn) on first use and reuses it.
 *
 * Logs never contain the keys, tokens or customers' details.
 */

const env = () => (process.env.PESAPAL_ENV?.trim().toLowerCase() === 'live' ? 'live' : 'sandbox')
const baseUrl = () => (env() === 'live' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3')
const consumerKey = () => process.env.PESAPAL_CONSUMER_KEY?.trim() || ''
const consumerSecret = () => process.env.PESAPAL_CONSUMER_SECRET?.trim() || ''

export const pesapalConfigured = () => Boolean(consumerKey() && consumerSecret())
export const pesapalEnvironment = env

/** Where Pesapal sends payment notifications. */
export const ipnUrl = () => `${site.url}/payments/pesapal/ipn`

export class PesapalError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PesapalError'
  }
}

type PesapalErrorBody = { error?: { code?: string | null; message?: string | null } | null; status?: string | null }

function errorText(body: PesapalErrorBody | null, httpStatus: number) {
  const detail = body?.error?.message || body?.error?.code
  return `Pesapal returned HTTP ${httpStatus}${detail ? ` (${detail})` : ''}`
}

async function call<T extends PesapalErrorBody>(
  path: string,
  init: { method: 'GET' | 'POST'; body?: unknown; token?: string; acceptErrorBody?: boolean },
): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      method: init.method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })
  } catch (error) {
    throw new PesapalError(error instanceof Error && error.name === 'TimeoutError' ? 'Pesapal timed out' : 'Could not reach Pesapal')
  }
  const body = (await res.json().catch(() => null)) as T | null
  if (init.acceptErrorBody && body) return body
  // Pesapal also reports failures inside a 200 response, in `error`.
  if (!res.ok || !body || (body.error && (body.error.code || body.error.message))) {
    throw new PesapalError(errorText(body, res.status))
  }
  return body
}

// ─── Authentication: tokens last 5 minutes; reuse one until shortly before expiry. ───
let cachedToken: { token: string; expiresAt: number; env: string } | null = null

async function accessToken(): Promise<string> {
  if (!pesapalConfigured()) throw new PesapalError('Pesapal is not configured (PESAPAL_CONSUMER_KEY, PESAPAL_CONSUMER_SECRET).')
  const now = Date.now()
  if (cachedToken && cachedToken.env === env() && cachedToken.expiresAt - 30_000 > now) return cachedToken.token

  const body = await call<{ token?: string; expiryDate?: string } & PesapalErrorBody>('/api/Auth/RequestToken', {
    method: 'POST',
    body: { consumer_key: consumerKey(), consumer_secret: consumerSecret() },
  })
  if (!body.token) throw new PesapalError('Pesapal did not return an access token. Check the consumer key and secret.')
  const expiry = body.expiryDate ? Date.parse(body.expiryDate) : NaN
  cachedToken = { token: body.token, expiresAt: Number.isNaN(expiry) ? now + 4 * 60_000 : expiry, env: env() }
  return body.token
}

// ─── IPN registration ───
let cachedIpnId: { id: string; url: string; env: string } | null = null

type IpnRecord = { url?: string; ipn_id?: string } & PesapalErrorBody

/** The notification ID to send with every order. Registers this site's IPN URL once if needed. */
export async function notificationId(): Promise<string> {
  const configured = process.env.PESAPAL_IPN_ID?.trim()
  if (configured) return configured
  const url = ipnUrl()
  if (cachedIpnId && cachedIpnId.url === url && cachedIpnId.env === env()) return cachedIpnId.id
  if (/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/.test(url)) {
    // Pesapal refuses to register local addresses. Locally, set PESAPAL_IPN_ID to the
    // ID of any registered public URL (payments are then confirmed when the
    // candidate returns from Pesapal), or expose the site with a tunnel.
    throw new PesapalError('Pesapal cannot send notifications to a local address. Set PESAPAL_IPN_ID for local testing.')
  }

  const token = await accessToken()
  const list = await call<IpnRecord[] & PesapalErrorBody>('/api/URLSetup/GetIpnList', { method: 'GET', token })
  const existing = Array.isArray(list) ? list.find((ipn) => ipn.url === url && ipn.ipn_id) : undefined
  if (existing?.ipn_id) {
    cachedIpnId = { id: existing.ipn_id, url, env: env() }
    return existing.ipn_id
  }

  const registered = await call<IpnRecord>('/api/URLSetup/RegisterIPN', {
    method: 'POST',
    token,
    body: { url, ipn_notification_type: 'GET' },
  })
  if (!registered.ipn_id) throw new PesapalError('Pesapal did not return an IPN ID when registering the notification URL.')
  cachedIpnId = { id: registered.ipn_id, url, env: env() }
  return registered.ipn_id
}

// ─── Orders ───
export type SubmitOrderInput = {
  merchantReference: string
  amount: number
  currency: string
  description: string
  callbackUrl: string
  cancellationUrl?: string
  customer: { firstName: string; lastName: string; phone: string; email: string | null }
}

export async function submitOrder(input: SubmitOrderInput): Promise<{ orderTrackingId: string; redirectUrl: string }> {
  const [token, ipnId] = [await accessToken(), await notificationId()]
  const body = await call<{ order_tracking_id?: string; redirect_url?: string } & PesapalErrorBody>(
    '/api/Transactions/SubmitOrderRequest',
    {
      method: 'POST',
      token,
      body: {
        id: input.merchantReference.slice(0, 50),
        currency: input.currency,
        amount: input.amount,
        description: input.description.slice(0, 100),
        callback_url: input.callbackUrl,
        ...(input.cancellationUrl ? { cancellation_url: input.cancellationUrl } : {}),
        notification_id: ipnId,
        redirect_mode: 'TOP_WINDOW',
        billing_address: {
          phone_number: input.customer.phone,
          ...(input.customer.email ? { email_address: input.customer.email } : {}),
          country_code: 'UG',
          first_name: input.customer.firstName,
          last_name: input.customer.lastName,
        },
      },
    },
  )
  if (!body.order_tracking_id || !body.redirect_url) throw new PesapalError('Pesapal did not return a payment page for the order.')
  return { orderTrackingId: body.order_tracking_id, redirectUrl: body.redirect_url }
}

/**
 * While the customer has not paid, Pesapal answers with an error body
 * (e.g. code "payment_details_not_found", "Pending Payment") rather than a
 * status, so the body is returned as-is and interpreted by decidePaymentStatus,
 * which treats anything but a matching COMPLETED / FAILED / REVERSED as pending.
 */
export async function getTransactionStatus(orderTrackingId: string): Promise<PesapalTransactionStatus> {
  const token = await accessToken()
  return call<PesapalTransactionStatus & PesapalErrorBody>(
    `/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
    { method: 'GET', token, acceptErrorBody: true },
  )
}
