import { describe, expect, it } from 'vitest'
import {
  ACCESS_TOKEN_PATTERN,
  checkoutSchema,
  cleanFilename,
  contentTypeForKey,
  detectFileType,
  generateAccessToken,
  generateReference,
  hashAccessToken,
  isKeyForRegistration,
  normalizePaymentCode,
  normalizeReference,
  PAYMENT_CODE_PATTERN,
  objectKeyFor,
  REFERENCE_PATTERN,
  samePaymentCode,
  samePhone,
  splitName,
  uploadProblem,
} from './core'

describe('references and tokens', () => {
  it('generates readable references', () => {
    for (let i = 0; i < 50; i++) expect(generateReference()).toMatch(REFERENCE_PATTERN)
  })

  it('normalises what people type', () => {
    expect(normalizeReference(' jlu-7f3k9q2m ')).toBe('JLU-7F3K9Q2M')
    expect(normalizeReference('JLU7F3K9Q2M')).toBe('JLU-7F3K9Q2M')
  })

  it('generates unguessable tokens and stores only a hash', () => {
    const token = generateAccessToken()
    expect(token).toMatch(ACCESS_TOKEN_PATTERN)
    expect(generateAccessToken()).not.toBe(token)
    expect(hashAccessToken(token)).toMatch(/^[0-9a-f]{64}$/)
    expect(hashAccessToken(token)).not.toContain(token)
  })
})

describe('payment confirmation codes', () => {
  it('accepts codes as people type them from an SMS', () => {
    expect(normalizePaymentCode('  1234 5678 901 ')).toBe('12345678901')
    expect(PAYMENT_CODE_PATTERN.test(normalizePaymentCode('MP240101.1234.A12345'))).toBe(true)
    expect(PAYMENT_CODE_PATTERN.test('abc')).toBe(false)
    expect(PAYMENT_CODE_PATTERN.test('<script>')).toBe(false)
  })

  it('compares ignoring case and spaces, and never matches a missing code', () => {
    expect(samePaymentCode('QK7XB2LM9', 'qk7x b2lm9')).toBe(true)
    expect(samePaymentCode('QK7XB2LM9', 'QK7XB2LM8')).toBe(false)
    expect(samePaymentCode(null, '')).toBe(false)
    expect(samePaymentCode('', '')).toBe(false)
  })
})

describe('people', () => {
  it('matches Ugandan phone numbers in any format', () => {
    expect(samePhone('0772 123 456', '+256 772 123456')).toBe(true)
    expect(samePhone('0772123456', '0772123457')).toBe(false)
    expect(samePhone('', '')).toBe(false)
  })

  it('splits names for Pesapal', () => {
    expect(splitName('Sarah Nakato Namubiru')).toEqual({ firstName: 'Sarah', lastName: 'Nakato Namubiru' })
    expect(splitName('Sarah')).toEqual({ firstName: 'Sarah', lastName: 'Sarah' })
  })
})

describe('checkoutSchema', () => {
  const valid = { fullName: '  Sarah   Namubiru ', phone: '0772 123456', email: '', consent: 'on' }

  it('accepts and tidies a valid checkout', () => {
    const parsed = checkoutSchema.parse(valid)
    expect(parsed).toMatchObject({ fullName: 'Sarah Namubiru', email: null })
  })

  it('requires a full name, a valid phone and consent', () => {
    expect(checkoutSchema.safeParse({ ...valid, fullName: 'Sarah' }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...valid, phone: 'call me' }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...valid, consent: undefined }).success).toBe(false)
    expect(checkoutSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false)
  })
})

describe('uploaded files', () => {
  const bytes = (...b: number[]) => new Uint8Array([...b, 0, 0, 0, 0, 0, 0, 0, 0])

  it('recognises files by content', () => {
    expect(detectFileType(bytes(0x25, 0x50, 0x44, 0x46, 0x2d))).toBe('application/pdf')
    expect(detectFileType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg')
    expect(detectFileType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('image/png')
  })

  it('rejects other content, whatever its name', () => {
    expect(detectFileType(new TextEncoder().encode('<html><script>'))).toBeNull()
    expect(detectFileType(bytes(0x4d, 0x5a))).toBeNull() // Windows executable
    expect(detectFileType(new Uint8Array())).toBeNull()
  })

  it('enforces type, size and count limits', () => {
    const ok = { filename: 'page1.jpg', size: 2_000_000, contentType: 'image/jpeg' }
    expect(uploadProblem(ok, 0)).toBeNull()
    expect(uploadProblem({ ...ok, contentType: 'image/gif' }, 0)).toMatch(/PDF, JPG or PNG/)
    expect(uploadProblem({ ...ok, size: 50_000_000 }, 0)).toMatch(/larger than/)
    expect(uploadProblem({ ...ok, size: 0 }, 0)).toMatch(/empty/)
    expect(uploadProblem(ok, 15)).toMatch(/up to 15/)
  })

  it('only accepts storage keys this server issued for the same registration', () => {
    const key = objectKeyFor(42, 'image/png')
    expect(isKeyForRegistration(key, 42)).toBe(true)
    expect(isKeyForRegistration(key, 43)).toBe(false)
    expect(isKeyForRegistration('candidate-registrations/42/../43/x.png', 42)).toBe(false)
    expect(isKeyForRegistration('candidate-registrations/42/not-a-uuid.png', 42)).toBe(false)
    expect(contentTypeForKey(key)).toBe('image/png')
  })

  it('cleans file names', () => {
    expect(cleanFilename('C:\\Users\\me\\<script>form.pdf')).toBe('_script_form.pdf')
    expect(cleanFilename('')).toBe('document')
  })
})
