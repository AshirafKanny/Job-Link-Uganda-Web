import { registrationForToken } from '@/lib/candidate-registration/access'
import { FORM_FORMATS, readFormFile, type FormFormat } from '@/lib/candidate-registration/form-files'

/** GET ?format=pdf|docx — the blank registration form, for paid registrations only. */
export async function GET(request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params
  const registration = await registrationForToken(token)
  if (!registration || registration.payment.status !== 'paid') {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }
  const requested = new URL(request.url).searchParams.get('format')
  const format: FormFormat = requested === 'docx' ? 'docx' : 'pdf'
  const data = await readFormFile(format)
  if (!data) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

  const { file, contentType } = FORM_FORMATS[format]
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${file}"`,
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
