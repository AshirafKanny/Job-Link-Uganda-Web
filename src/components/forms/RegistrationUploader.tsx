'use client'

import { useRouter } from 'next/navigation'
import { useId, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'

type Props = {
  token: string
  /** Files already uploaded, to enforce the limit in the browser too (the server enforces it). */
  uploadedCount: number
  maxFiles: number
  maxFileBytes: number
}

type Item = { name: string; progress: number; status: 'uploading' | 'done' | 'error'; error?: string }

const ACCEPT = 'application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png'
const TYPES = ['application/pdf', 'image/jpeg', 'image/png']

/** PUT with progress (fetch cannot report upload progress). */
function putWithProgress(url: string, file: File, contentType: string, onProgress: (fraction: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.setRequestHeader('Content-Type', contentType)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Storage returned ${xhr.status}`)))
    xhr.onerror = () => reject(new Error('Network error'))
    xhr.send(file)
  })
}

async function readError(res: Response) {
  const body = (await res.json().catch(() => null)) as { error?: string } | null
  return body?.error ?? 'The upload failed. Please try again.'
}

export function RegistrationUploader({ token, uploadedCount, maxFiles, maxFileBytes }: Props) {
  const router = useRouter()
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const endpoint = `/candidate-registration/access/${token}/uploads`
  const maxMb = Math.round(maxFileBytes / 1024 / 1024)

  const update = (index: number, patch: Partial<Item>) => setItems((all) => all.map((it, i) => (i === index ? { ...it, ...patch } : it)))

  async function uploadOne(file: File, index: number) {
    // Quick checks for instant feedback; the server checks the real file content.
    if (!TYPES.includes(file.type)) throw new Error('Please upload a PDF, JPG or PNG file.')
    if (file.size > maxFileBytes) throw new Error(`This file is larger than ${maxMb} MB. Please upload a smaller scan or photo.`)

    const start = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'start', filename: file.name, size: file.size, contentType: file.type }),
    })
    if (!start.ok) throw new Error(await readError(start))
    const plan = (await start.json()) as { mode: 'r2'; key: string; url: string; contentType: string } | { mode: 'local' }

    if (plan.mode === 'r2') {
      await putWithProgress(plan.url, file, plan.contentType, (f) => update(index, { progress: Math.round(f * 95) }))
      const done = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'complete', key: plan.key, filename: file.name }),
      })
      if (!done.ok) throw new Error(await readError(done))
    } else {
      const form = new FormData()
      form.set('file', file)
      const res = await fetch(endpoint, { method: 'POST', body: form })
      if (!res.ok) throw new Error(await readError(res))
    }
  }

  async function onFiles(list: FileList | null) {
    const files = Array.from(list ?? [])
    if (files.length === 0) return
    const room = Math.max(0, maxFiles - uploadedCount)
    const accepted = files.slice(0, room)
    const next: Item[] = accepted.map((f) => ({ name: f.name, progress: 0, status: 'uploading' }))
    for (const f of files.slice(room)) next.push({ name: f.name, progress: 0, status: 'error', error: `You can upload up to ${maxFiles} files.` })
    setItems(next)
    setBusy(true)
    // One at a time: kinder to slow mobile connections, and keeps the server's file list consistent.
    for (const [i, file] of accepted.entries()) {
      try {
        await uploadOne(file, i)
        update(i, { status: 'done', progress: 100 })
      } catch (error) {
        update(i, { status: 'error', error: error instanceof Error ? error.message : 'The upload failed.' })
      }
    }
    setBusy(false)
    if (inputRef.current) inputRef.current.value = ''
    router.refresh()
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-control border-2 border-dashed border-line-strong bg-surface-muted px-6 py-10 text-center transition-colors hover:border-ink"
      >
        <Icon name="document" size={30} className="text-brand-red" />
        <span className="font-display font-bold">{busy ? 'Uploading…' : 'Choose files to upload'}</span>
        <span className="text-sm text-ink-muted">PDF, JPG or PNG, up to {maxMb} MB each. You can choose several photos at once.</span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={ACCEPT}
          disabled={busy || uploadedCount >= maxFiles}
          onChange={(e) => onFiles(e.currentTarget.files)}
          className="sr-only"
        />
      </label>

      {items.length > 0 && (
        <ul className="mt-4 space-y-3" aria-live="polite">
          {items.map((item, i) => (
            <li key={`${item.name}-${i}`} className="text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium">{item.name}</span>
                <span className={item.status === 'error' ? 'text-danger' : item.status === 'done' ? 'text-success' : 'text-ink-muted'}>
                  {item.status === 'done' ? 'Uploaded' : item.status === 'error' ? 'Not uploaded' : `${item.progress}%`}
                </span>
              </div>
              {item.status === 'uploading' && (
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full bg-brand-red transition-[width]" style={{ width: `${item.progress}%` }} />
                </div>
              )}
              {item.error && <p className="mt-1 text-danger">{item.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
