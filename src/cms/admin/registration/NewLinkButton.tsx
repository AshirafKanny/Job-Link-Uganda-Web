'use client'

import { useState, type CSSProperties } from 'react'

type Result = { url: string; reference: string; phone: string }

/** Ugandan number as WhatsApp wants it: 2567XXXXXXXX. Null when it does not look Ugandan. */
function whatsappNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  if (/^2567\d{8}$/.test(digits)) return digits
  if (/^07\d{8}$/.test(digits)) return `256${digits.slice(1)}`
  if (/^7\d{8}$/.test(digits)) return `256${digits}`
  return null
}

const box: CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 4, padding: 12, marginBottom: 'var(--base)' }
const muted: CSSProperties = { fontSize: 12, color: 'var(--theme-elevation-500)', margin: '6px 0' }

export function NewLinkButton({ id, paid }: { id: string; paid: boolean }) {
  const [state, setState] = useState<'idle' | 'working' | 'error'>('idle')
  const [result, setResult] = useState<Result | null>(null)
  const [copied, setCopied] = useState(false)

  async function issue() {
    if (!window.confirm('Send this candidate a new private link? Their old link will stop working.')) return
    setState('working')
    try {
      const res = await fetch(`/api/candidate-registrations/${id}/new-link`, { method: 'POST', credentials: 'include' })
      if (!res.ok) throw new Error(String(res.status))
      setResult((await res.json()) as Result)
      setState('idle')
    } catch {
      setState('error')
    }
  }

  const message = result
    ? `Hello from Job Link Uganda. Here is your new private link for the registration form (reference ${result.reference}). Open it to download the form and upload your completed form. Please keep it private:\n${result.url}`
    : ''
  const wa = result ? whatsappNumber(result.phone) : null

  return (
    <div style={box}>
      <p className="field-label" style={{ marginBottom: 4 }}>
        Candidate lost their link?
      </p>
      {!result ? (
        <>
          <p style={muted}>
            First confirm it is really them: they contact you from the phone number on this record and give their full name
            {paid ? ' (and, if they have it, the payment transaction ID)' : ''}. Then issue a new link and send it to that number only.
          </p>
          <button type="button" onClick={issue} disabled={state === 'working'} className="btn btn--style-secondary btn--size-small" style={{ margin: 0 }}>
            {state === 'working' ? 'Issuing…' : 'Issue a new private link'}
          </button>
          {state === 'error' && <p style={{ ...muted, color: 'var(--theme-error-500)' }}>Could not issue a link. Reload the page and try again.</p>}
        </>
      ) : (
        <>
          <p style={muted}>New link issued. It is shown only now; the old link no longer works.</p>
          <textarea readOnly value={result.url} rows={3} style={{ width: '100%', fontSize: 12 }} onFocus={(e) => e.currentTarget.select()} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {wa && (
              <a href={`https://wa.me/${wa}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
                className="btn btn--style-primary btn--size-small" style={{ margin: 0 }}>
                Send on WhatsApp
              </a>
            )}
            <button type="button" className="btn btn--style-secondary btn--size-small" style={{ margin: 0 }}
              onClick={async () => { await navigator.clipboard.writeText(message).catch(() => undefined); setCopied(true) }}>
              {copied ? 'Message copied' : 'Copy message'}
            </button>
          </div>
          <p style={muted}>Sends to {result.phone}, the number on this record.</p>
        </>
      )}
    </div>
  )
}
