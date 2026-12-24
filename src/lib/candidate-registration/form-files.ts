import 'server-only'
import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { describeFile, readBucketObject, storageMode } from '@/lib/storage/private-files'

/**
 * The blank registration form. It is the paid product, so it is never in
 * /public and never in git (the repository is public):
 *
 * - production: objects `forms/<file>` in the PRIVATE R2 bucket (the same
 *   bucket as candidates' uploads; see docs/candidate-registration.md);
 * - local development: files in private/candidate-registration/ (git-ignored).
 *
 * Either way it is only served through the paid, access-checked route. The PDF
 * is optional: export it from Word ("Save As → PDF").
 */
const DIR = path.join(process.cwd(), 'private', 'candidate-registration')
const BUCKET_PREFIX = 'forms/'
const BASENAME = 'job-link-uganda-candidate-registration-form'

export const FORM_FORMATS = {
  pdf: { file: `${BASENAME}.pdf`, contentType: 'application/pdf', label: 'PDF (best for printing)' },
  docx: {
    file: `${BASENAME}.docx`,
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    label: 'Word document',
  },
} as const

export type FormFormat = keyof typeof FORM_FORMATS

async function inBucket(file: string): Promise<boolean> {
  return storageMode() === 'r2' && (await describeFile(`${BUCKET_PREFIX}${file}`)) !== null
}

async function onDisk(file: string): Promise<boolean> {
  try {
    await access(path.join(DIR, file))
    return true
  } catch {
    return false
  }
}

export async function availableFormFormats(): Promise<FormFormat[]> {
  const formats: FormFormat[] = []
  for (const format of Object.keys(FORM_FORMATS) as FormFormat[]) {
    const { file } = FORM_FORMATS[format]
    if ((await inBucket(file)) || (await onDisk(file))) formats.push(format)
  }
  return formats
}

export async function readFormFile(format: FormFormat): Promise<Buffer | null> {
  const { file } = FORM_FORMATS[format]
  const fromBucket = await readBucketObject(`${BUCKET_PREFIX}${file}`)
  if (fromBucket) return fromBucket
  try {
    return await readFile(path.join(DIR, file))
  } catch {
    return null
  }
}
