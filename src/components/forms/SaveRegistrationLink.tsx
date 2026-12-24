'use client'

import { useState } from 'react'
import { Icon, WhatsAppGlyph } from '@/components/ui/Icon'

type Props = {
  /** The candidate's absolute private link. */
  url: string
  reference: string
  /** Why they should save it, shown under the heading. */
  reason: string
}

/**
 * Helps a candidate keep their private link, since there are no accounts:
 * copy it, send it to themselves on WhatsApp, or email it to themselves.
 * Nothing here is sent to Job Link; the link stays on the candidate's phone.
 */
export function SaveRegistrationLink({ url, reference, reason }: Props) {
  const [copied, setCopied] = useState(false)
  const message = `My Job Link Uganda registration form page (reference ${reference}). Open it to download the form and upload it. Keep this link private:\n${url}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const field = document.getElementById('registration-link') as HTMLInputElement | null
      field?.select()
      document.execCommand?.('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 4000)
  }

  const button =
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-line-strong bg-surface px-4 font-display text-[0.95rem] font-bold text-ink transition-colors hover:border-ink'

  return (
    <section aria-labelledby="save-link" className="mt-6 border-2 border-ink p-5">
      <h2 id="save-link" className="flex items-center gap-2 text-lg font-extrabold">
        <Icon name="shield" size={20} /> Save this page now
      </h2>
      <p className="mt-1 text-ink-muted">{reason}</p>
      <p className="mt-3 text-sm text-ink-muted">
        Your reference: <strong className="font-display text-base tracking-wide text-ink">{reference}</strong>
      </p>
      <label htmlFor="registration-link" className="sr-only">
        Your private link
      </label>
      <input
        id="registration-link"
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-3 block w-full truncate rounded-control border border-line bg-surface-muted px-3 py-2.5 text-sm text-ink-muted"
      />
      <div className="mt-3 flex flex-wrap gap-3">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener" className={button}>
          <WhatsAppGlyph size={18} /> Send to my WhatsApp
        </a>
        <button type="button" onClick={copy} className={button} aria-live="polite">
          <Icon name={copied ? 'check' : 'document'} size={18} /> {copied ? 'Link copied' : 'Copy link'}
        </button>
        <a href={`mailto:?subject=${encodeURIComponent(`Job Link Uganda registration form (${reference})`)}&body=${encodeURIComponent(message)}`} className={button}>
          <Icon name="mail" size={18} /> Email it to me
        </a>
      </div>
      <p className="mt-3 text-sm text-ink-subtle">
        On WhatsApp, choose <strong>Message yourself</strong> (your own name at the top of the list). Lost the link later? On the{' '}
        registration page choose <strong>Get your form again</strong> and enter your phone number with this reference, or with the
        transaction ID from your Mobile Money SMS.
      </p>
    </section>
  )
}
