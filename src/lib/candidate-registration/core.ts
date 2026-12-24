import { createHash, randomBytes, randomInt, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { candidateRegistration } from '@/config/candidate-registration'

/**
 * Pure helpers for the paid candidate registration form (no database or
 * network access, unit-tested).
 */

// ─── References and access links ───

/** No 0/O, 1/I/L: references are read out over the phone. */
const REFERENCE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

/** A public reference such as "JLU-7F3K9Q2M" (8 characters, about 40 bits). Printed on receipts. */
export function generateReference(): string {
  let code = ''
  for (let i = 0; i < 8; i++) code += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)]
  return `JLU-${code}`
}

export const REFERENCE_PATTERN = /^JLU-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$/

export function normalizeReference(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '').replace(/^JLU(?!-)/, 'JLU-')
}

/**
 * The secret in a candidate's private access link. Only its hash is stored,
 * so a database leak does not expose working links.
 */
export function generateAccessToken(): string {
  return randomBytes(32).toString('base64url')
}

export function hashAccessToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export const ACCESS_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

/**
 * A payment confirmation code as a candidate types it: the transaction ID from
 * their Mobile Money SMS or Pesapal receipt. Spaces dropped, case kept for the
 * lookup; codes are compared ignoring case.
 */
export function normalizePaymentCode(input: string): string {
  return input.trim().replace(/\s+/g, '').slice(0, 60)
}

export const PAYMENT_CODE_PATTERN = /^[A-Za-z0-9._-]{5,60}$/

export function samePaymentCode(stored: string | null | undefined, typed: string): boolean {
  return !!stored && stored.replace(/\s+/g, '').toLowerCase() === normalizePaymentCode(typed).toLowerCase()
}

// ─── People ───

/** Ugandan numbers compared by their last 9 digits, so "0772 123456" matches "+256 772 123 456". */
export function phoneKey(phone: string): string {
  return phone.replace(/\D/g, '').slice(-9)
}

export function samePhone(a: string, b: string): boolean {
  const ka = phoneKey(a)
  return ka.length === 9 && ka === phoneKey(b)
}

export function splitName(fullName: string): { firstName: string; lastName: string } {
  const [first = '', ...rest] = fullName.trim().split(/\s+/)
  return { firstName: first, lastName: rest.length > 0 ? rest.join(' ') : first }
}

/** "Sarah Namubiru" → "Sarah". Pages show only the first name to whoever holds the link. */
export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? ''

// ─── The checkout form ───

const text = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim())
    .pipe(z.string().max(max, `Please keep this under ${max} characters.`))

export const checkoutSchema = z.object({
  fullName: text(100).pipe(
    z
      .string()
      .min(3, 'Please enter your full name.')
      .refine((v) => v.includes(' '), 'Please enter your first and last name.'),
  ),
  phone: text(30).pipe(
    z.string().regex(/^\+?[0-9\s()-]{9,20}$/, 'Please enter a valid phone number, e.g. 07XX XXX XXX or +256 7XX XXX XXX.'),
  ),
  email: text(150)
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.union([z.null(), z.email('Please enter a valid email address, or leave it empty.')])),
  consent: z.literal('on', {
    error: 'Please confirm that you understand what the payment is for.',
  }),
})

export type CheckoutFields = keyof z.input<typeof checkoutSchema>
export const CHECKOUT_FIELDS: CheckoutFields[] = ['fullName', 'phone', 'email', 'consent']

export type CheckoutState =
  | { status: 'idle' }
  | {
      status: 'error'
      message: string
      fieldErrors: Partial<Record<CheckoutFields, string>>
      values: Partial<Record<CheckoutFields, string>>
    }

export function readCheckoutValues(formData: FormData): Partial<Record<CheckoutFields, string>> {
  return Object.fromEntries(
    CHECKOUT_FIELDS.map((f) => {
      const value = formData.get(f)
      return [f, typeof value === 'string' ? value : undefined]
    }),
  )
}

export function checkoutFieldErrors(issues: readonly { path: readonly PropertyKey[]; message: string }[]) {
  const fieldErrors: Partial<Record<CheckoutFields, string>> = {}
  for (const issue of issues) fieldErrors[issue.path[0] as CheckoutFields] ??= issue.message
  return fieldErrors
}

// ─── Uploaded files ───

/**
 * What a file really is, from its first bytes. The name and the browser's
 * content type are claims; these signatures are not.
 */
export function detectFileType(bytes: Uint8Array): keyof typeof candidateRegistration.uploads.types | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b)
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return 'application/pdf' // %PDF-
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png'
  return null
}

export type UploadRequest = { filename: string; size: number; contentType: string }

/** Checks an upload before any storage is used. Returns a message for the candidate, or null if acceptable. */
export function uploadProblem(request: UploadRequest, alreadyUploaded: number): string | null {
  const { maxFileBytes, maxFiles, types } = candidateRegistration.uploads
  if (alreadyUploaded >= maxFiles) return `You can upload up to ${maxFiles} files. Contact us if you need to send more.`
  if (!types[request.contentType]) return 'Please upload a PDF, JPG or PNG file.'
  if (!Number.isFinite(request.size) || request.size <= 0) return 'This file is empty.'
  if (request.size > maxFileBytes) return `This file is larger than ${Math.round(maxFileBytes / 1024 / 1024)} MB. Please upload a smaller scan or photo.`
  if (!request.filename.trim()) return 'The file has no name.'
  return null
}

/** Keeps a readable, harmless version of the candidate's file name for staff. */
export function cleanFilename(filename: string): string {
  const base = filename.split(/[\\/]/).pop() ?? ''
  return base.replace(/[^\w.\- ()]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 120) || 'document'
}

const KEY_PREFIX = 'candidate-registrations'

/** Storage keys are always made here, never taken from the browser. */
export function objectKeyFor(registrationId: number | string, contentType: string): string {
  const ext = candidateRegistration.uploads.types[contentType] ?? 'bin'
  return `${KEY_PREFIX}/${registrationId}/${randomUUID()}.${ext}`
}

/** True only for a key this server would have issued for this registration. */
export function isKeyForRegistration(key: string, registrationId: number | string): boolean {
  const pattern = new RegExp(`^${KEY_PREFIX}/${String(registrationId).replace(/[^0-9a-z]/gi, '')}/[0-9a-f-]{36}\\.(pdf|jpg|png)$`)
  return pattern.test(key)
}

export function contentTypeForKey(key: string): string | null {
  const ext = key.split('.').pop()
  const entry = Object.entries(candidateRegistration.uploads.types).find(([, e]) => e === ext)
  return entry ? entry[0] : null
}
