import { registrationsRepo, type Registration } from '@/data/payload/registrations'
import { registrationForToken } from '@/lib/candidate-registration/access'
import {
  cleanFilename,
  contentTypeForKey,
  detectFileType,
  isKeyForRegistration,
  objectKeyFor,
  uploadProblem,
} from '@/lib/candidate-registration/core'
import { canUpload } from '@/lib/candidate-registration/service'
import { rateLimit } from '@/lib/security/rate-limit'
import {
  deleteFile,
  describeFile,
  readFileStart,
  signedUploadUrl,
  storageMode,
  writeLocalFile,
} from '@/lib/storage/private-files'

/**
 * Uploads for a candidate's completed registration form.
 *
 * With Cloudflare R2 (production), the browser sends the file straight to the
 * private bucket, which avoids Vercel's 4.5 MB request limit:
 *   1. POST JSON {action:"start", filename, size, contentType} → a signed PUT URL (10 minutes) and a server-chosen key
 *   2. the browser PUTs the file to that URL
 *   3. POST JSON {action:"complete", key, filename} → the server checks the stored
 *      file's size and real type (from its first bytes), then records it
 * Without R2 (local development), POST multipart/form-data with `file` instead.
 */

type Ctx = { params: Promise<{ token: string }> }

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } })

async function authorise(ctx: Ctx): Promise<{ registration: Registration } | { response: Response }> {
  const { token } = await ctx.params
  const registration = await registrationForToken(token)
  if (!registration) return { response: json({ error: 'This link is not valid.' }, 404) }
  if (!canUpload(registration)) {
    return {
      response: json(
        { error: registration.payment.status === 'paid' ? 'Your form has already been submitted.' : 'Payment has not been confirmed yet.' },
        409,
      ),
    }
  }
  if (!rateLimit(`registration-upload:${registration.id}`, 60, 15 * 60 * 1000).allowed) {
    return { response: json({ error: 'Too many uploads in a short time. Please wait a few minutes.' }, 429) }
  }
  return { registration }
}

const publicDoc = (doc: Registration['documents'][number]) => ({
  id: doc.id,
  filename: doc.filename,
  contentType: doc.contentType,
  size: doc.size,
  uploadedAt: doc.uploadedAt,
})

export async function POST(request: Request, ctx: Ctx) {
  const auth = await authorise(ctx)
  if ('response' in auth) return auth.response
  const { registration } = auth
  const mode = storageMode()
  if (mode === 'unavailable') return json({ error: 'Uploads are not available at the moment. Please try again later.' }, 503)

  // ── Local development: the file comes through this server. ──
  if (request.headers.get('content-type')?.startsWith('multipart/form-data')) {
    if (mode !== 'local') return json({ error: 'Upload the file directly to storage.' }, 400)
    const form = await request.formData().catch(() => null)
    const file = form?.get('file')
    if (!(file instanceof File)) return json({ error: 'No file was received.' }, 400)
    const bytes = new Uint8Array(await file.arrayBuffer())
    const realType = detectFileType(bytes)
    if (!realType) return json({ error: 'This file is not a real PDF, JPG or PNG. Please upload a scan or photo of your form.' }, 400)
    const problem = uploadProblem({ filename: file.name, size: bytes.byteLength, contentType: realType ?? 'unknown' }, registration.documents.length)
    if (problem) return json({ error: problem }, 400)
    const key = objectKeyFor(registration.id, realType!)
    await writeLocalFile(key, bytes)
    const updated = await registrationsRepo.addDocument(registration.id, {
      key,
      filename: cleanFilename(file.name),
      contentType: realType!,
      size: bytes.byteLength,
      uploadedAt: new Date().toISOString(),
    })
    return json({ document: publicDoc(updated.documents.at(-1)!) })
  }

  const body = (await request.json().catch(() => null)) as
    | { action?: string; filename?: unknown; size?: unknown; contentType?: unknown; key?: unknown }
    | null

  // ── Step 1: a signed upload URL for one file. ──
  if (body?.action === 'start') {
    if (mode !== 'r2') return json({ mode: 'local' })
    const request = { filename: String(body.filename ?? ''), size: Number(body.size), contentType: String(body.contentType ?? '') }
    const problem = uploadProblem(request, registration.documents.length)
    if (problem) return json({ error: problem }, 400)
    const key = objectKeyFor(registration.id, request.contentType)
    return json({ mode: 'r2', key, url: await signedUploadUrl(key, request.contentType), contentType: request.contentType })
  }

  // ── Step 3: check what actually arrived in the bucket, then record it. ──
  if (body?.action === 'complete') {
    const key = String(body.key ?? '')
    if (mode !== 'r2' || !isKeyForRegistration(key, registration.id)) return json({ error: 'Unknown upload.' }, 400)
    if (registration.documents.some((d) => d.key === key)) {
      return json({ document: publicDoc(registration.documents.find((d) => d.key === key)!) })
    }
    const stored = await describeFile(key)
    if (!stored) return json({ error: 'The file did not arrive. Please try again.' }, 400)
    const expectedType = contentTypeForKey(key)
    const realType = detectFileType(await readFileStart(key))
    const problem =
      !realType || realType !== expectedType
        ? 'This file is not a real PDF, JPG or PNG. Please upload a scan or photo of your form.'
        : uploadProblem({ filename: String(body.filename ?? 'document'), size: stored.size, contentType: realType }, registration.documents.length)
    if (problem) {
      await deleteFile(key).catch(() => {})
      return json({ error: problem }, 400)
    }
    const updated = await registrationsRepo.addDocument(registration.id, {
      key,
      filename: cleanFilename(String(body.filename ?? 'document')),
      contentType: realType!,
      size: stored.size,
      uploadedAt: new Date().toISOString(),
    })
    return json({ document: publicDoc(updated.documents.at(-1)!) })
  }

  return json({ error: 'Unknown request.' }, 400)
}
