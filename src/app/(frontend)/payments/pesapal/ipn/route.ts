import { registrationsRepo } from '@/data/payload/registrations'
import { syncPayment } from '@/lib/candidate-registration/service'
import { pesapalConfigured } from '@/lib/payments/pesapal'
import { registrationReferenceFrom } from '@/lib/payments/pesapal-status'

/**
 * Pesapal IPN (instant payment notification): /payments/pesapal/ipn
 * https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/registeripnurl
 *
 * The notification is only a prompt: its contents are never trusted. The
 * status is fetched from Pesapal with our own credentials (syncPayment), and
 * must match the registration, amount and currency. Answers in the JSON shape
 * Pesapal expects; status 500 asks Pesapal to retry later.
 *
 * Registered as a GET IPN by default; POST is accepted too.
 */

type Notice = { trackingId: string; merchantReference: string; type: string }

async function handle(notice: Notice): Promise<Response> {
  const reply = (status: 200 | 500) =>
    Response.json(
      {
        orderNotificationType: notice.type || 'IPNCHANGE',
        orderTrackingId: notice.trackingId,
        orderMerchantReference: notice.merchantReference,
        status,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )

  if (!pesapalConfigured() || !/^[0-9a-f-]{36}$/i.test(notice.trackingId)) return reply(500)
  const reference = registrationReferenceFrom(notice.merchantReference)
  // Not one of ours (or malformed): retrying will not help, so acknowledge.
  if (!reference) return reply(200)

  try {
    const registration = await registrationsRepo.findByReference(reference)
    if (!registration) return reply(200)
    await syncPayment(registration, notice.trackingId)
    return reply(200)
  } catch (error) {
    console.error(`[pesapal] IPN for ${reference} failed:`, error instanceof Error ? error.message : 'unknown error')
    return reply(500)
  }
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams
  return handle({
    trackingId: q.get('OrderTrackingId') ?? '',
    merchantReference: q.get('OrderMerchantReference') ?? '',
    type: q.get('OrderNotificationType') ?? '',
  })
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const q = new URL(request.url).searchParams
  const pick = (key: string) => String(body?.[key] ?? q.get(key) ?? '')
  return handle({ trackingId: pick('OrderTrackingId'), merchantReference: pick('OrderMerchantReference'), type: pick('OrderNotificationType') })
}
