import type { CSSProperties } from 'react'

/**
 * Admin: the candidate's uploaded documents, each opened through the
 * access-checked endpoint (which records the access and issues a link that
 * expires within two minutes). Storage keys never reach the browser.
 */

type Doc = { id?: string | null; filename?: string | null; contentType?: string | null; size?: number | null; uploadedAt?: string | null }
type Props = { data?: { id?: number | string; documents?: Doc[] | null; submittedAt?: string | null } | null }

const sizeText = (bytes?: number | null) =>
  !bytes ? '' : bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
const when = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Kampala' }).format(new Date(iso))
    : ''
const kind = (type?: string | null) => (type === 'application/pdf' ? 'PDF' : type === 'image/png' ? 'PNG' : type === 'image/jpeg' ? 'JPG' : 'File')

const box: CSSProperties = { border: '1px solid var(--theme-elevation-150)', borderRadius: 4, marginBottom: 'calc(var(--base) * 1.5)' }
const row: CSSProperties = { display: 'flex', gap: 16, alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--theme-elevation-100)' }

export function RegistrationDocuments({ data }: Props) {
  const docs = data?.documents ?? []
  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      <p className="field-label" style={{ marginBottom: 8 }}>
        Uploaded documents
      </p>
      {docs.length === 0 || !data?.id ? (
        <p style={{ color: 'var(--theme-elevation-500)' }}>The candidate has not uploaded their completed form yet.</p>
      ) : (
        <div style={box}>
          <p style={{ padding: '10px 16px', margin: 0, fontSize: 13, color: 'var(--theme-elevation-600)' }}>
            Contains sensitive personal data. Each time you open a file it is recorded in the access log. Do not download copies to
            shared or personal devices.
          </p>
          {docs.map((doc, i) => (
            <div key={doc.id ?? i} style={row}>
              <span style={{ fontWeight: 600, minWidth: 36 }}>{kind(doc.contentType)}</span>
              <span style={{ flex: 1, wordBreak: 'break-all' }}>
                {doc.filename}
                <span style={{ display: 'block', fontSize: 12, color: 'var(--theme-elevation-500)' }}>
                  {[sizeText(doc.size), when(doc.uploadedAt)].filter(Boolean).join(' · ')}
                </span>
              </span>
              {doc.id && (
                <a
                  href={`/api/candidate-registrations/${data.id}/documents/${doc.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--style-secondary btn--size-small"
                  style={{ margin: 0 }}
                >
                  Open
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
