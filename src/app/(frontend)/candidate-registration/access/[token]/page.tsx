import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { after } from 'next/server'
import { RegistrationUploader } from '@/components/forms/RegistrationUploader'
import { SaveRegistrationLink } from '@/components/forms/SaveRegistrationLink'
import { ArrowLink, Button, buttonClasses } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { candidateRegistration } from '@/config/candidate-registration'
import { candidateRegistrationEnabled } from '@/config/features'
import { formatUgx } from '@/content/training'
import type { Registration } from '@/data/payload/registrations'
import { registrationForToken } from '@/lib/candidate-registration/access'
import { firstName } from '@/lib/candidate-registration/core'
import { availableFormFormats, FORM_FORMATS } from '@/lib/candidate-registration/form-files'
import { accessUrl, canUpload, sendPaidEmailOnce, syncPayment } from '@/lib/candidate-registration/service'
import { formatKampalaDateTime } from '@/lib/email/templates'
import { routes } from '@/lib/routes'
import { rateLimit } from '@/lib/security/rate-limit'
import { removeUploadedDocument, retryPayment, submitForm } from './actions'

type Props = {
  params: Promise<{ token: string }>
  searchParams: Promise<{ OrderTrackingId?: string | string[]; notice?: string | string[] }>
}

export const metadata: Metadata = {
  title: 'Your registration form',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

const price = formatUgx(candidateRegistration.price)
const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)
const fileSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

const notices: Record<string, { tone: 'ok' | 'warn'; text: string }> = {
  submitted: { tone: 'ok', text: 'Thank you. Your registration form has been submitted to our recruitment team.' },
  wait: { tone: 'warn', text: 'You have tried to pay several times in a short time. Please wait a few minutes and try again.' },
  'payment-error': { tone: 'warn', text: 'We could not connect to the payment service just now. Please try again in a few minutes.' },
}

const reviewText: Partial<Record<Registration['reviewStatus'], { title: string; text: string }>> = {
  submitted: { title: 'Form submitted', text: 'Our recruitment team will review your form and contact you on the phone number you gave us.' },
  'in-review': { title: 'Your form is being reviewed', text: 'Our recruitment team is reviewing your form. We will contact you if we need anything else.' },
  approved: { title: 'You are registered', text: 'Your registration is complete. We will contact you when a suitable vacancy comes up.' },
  rejected: { title: 'We could not accept this registration', text: 'Please contact us and quote your reference number.' },
}

export default async function RegistrationAccessPage({ params, searchParams }: Props) {
  if (!candidateRegistrationEnabled) notFound()
  const [{ token }, query] = await Promise.all([params, searchParams])
  let registration = await registrationForToken(token)

  if (!registration) {
    return (
      <Shell title="This link is not valid">
        <p className="text-ink-muted">
          The link may be incomplete, or a newer link has replaced it. If you have paid for the registration form, you can get a new link
          with your phone number and your reference or Mobile Money transaction ID.
        </p>
        <ArrowLink href={routes.registrationRecover()} className="mt-5">
          Get a new link
        </ArrowLink>
      </Shell>
    )
  }

  // Returning from Pesapal (or reloading while payment is pending): ask Pesapal for the real status.
  const returnedTrackingId = first(query.OrderTrackingId)
  const trackingId = returnedTrackingId && /^[0-9a-f-]{36}$/i.test(returnedTrackingId) ? returnedTrackingId : null
  if (registration.payment.status !== 'paid' && (trackingId || registration.payment.orderTrackingId)) {
    if (rateLimit(`registration-sync:${registration.id}`, 30, 10 * 60 * 1000).allowed) {
      try {
        registration = await syncPayment(registration, trackingId)
      } catch (error) {
        console.error(`[registration] ${registration.reference}: status check failed:`, error instanceof Error ? error.message : 'unknown error')
      }
    }
  }
  // Drop Pesapal's query string so the address bar shows the plain private link.
  if (returnedTrackingId) redirect(routes.registrationAccess(token))

  if (registration.payment.status === 'paid') {
    const paid = registration
    after(() => sendPaidEmailOnce(paid, token))
  }

  const notice = notices[first(query.notice) ?? '']
  const name = firstName(registration.fullName)

  if (registration.payment.status !== 'paid') {
    const failed = registration.payment.status === 'failed' || registration.payment.status === 'reversed'
    return (
      <Shell title={failed ? 'Your payment was not completed' : 'Waiting for your payment'} notice={notice}>
        <p className="text-ink-muted">
          {failed
            ? `Hello ${name}, your payment did not go through. No form has been released yet. You can try again below.`
            : `Hello ${name}, we have not received confirmation of your ${price} payment yet. Mobile Money payments can take a minute or two to confirm.`}
        </p>
        <SaveRegistrationLink
          url={accessUrl(token)}
          reference={registration.reference}
          reason="If you have paid, this page will release your form as soon as the payment is confirmed. Keep the link so you can come back to it."
        />
        <div className="mt-6 flex flex-wrap gap-3">
          {!failed && (
            <Link href={routes.registrationAccess(token)} className={buttonClasses('outline', 'lg')}>
              Check again
            </Link>
          )}
          <form action={retryPayment.bind(null, token)}>
            <Button type="submit" size="lg" arrow>
              {failed ? 'Try paying again' : `Pay ${price}`}
            </Button>
          </form>
        </div>
        <p className="mt-8 text-sm text-ink-subtle">
          If you have paid and this page does not update within 10 minutes, contact us and quote reference{' '}
          <strong className="text-ink">{registration.reference}</strong>. Do not pay twice.
        </p>
        <KeepPrivate />
      </Shell>
    )
  }

  const formats = await availableFormFormats()
  const uploadsOpen = canUpload(registration)
  const review = reviewText[registration.reviewStatus]
  const { maxFiles, maxFileBytes } = candidateRegistration.uploads

  return (
    <Shell title={`${name}, your registration form is ready`} notice={notice}>
      <dl className="grid gap-x-8 gap-y-3 border-l-4 border-success bg-success-soft p-5 text-[0.95rem] sm:grid-cols-2">
        <Receipt label="Reference" value={registration.reference} />
        <Receipt label="Amount paid" value={formatUgx(registration.payment.amount)} />
        {registration.payment.paidAt && <Receipt label="Paid" value={formatKampalaDateTime(new Date(registration.payment.paidAt))} />}
        {registration.payment.confirmationCode && <Receipt label="Confirmation code" value={registration.payment.confirmationCode} />}
      </dl>

      {uploadsOpen && (
        <SaveRegistrationLink
          url={accessUrl(token)}
          reference={registration.reference}
          reason="You will need this page again to upload your filled-in form after you print and complete it. Save the link before you leave."
        />
      )}

      <Step number={1} title="Download the form">
        {formats.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {formats.map((format, i) => (
              <a
                key={format}
                href={`${routes.registrationAccess(token)}/form?format=${format}`}
                className={buttonClasses(i === 0 ? 'primary' : 'outline', 'lg')}
              >
                <Icon name="document" size={18} /> {FORM_FORMATS[format].label}
              </a>
            ))}
          </div>
        ) : (
          <p className="text-ink-muted">The form is being updated. Please check back shortly or contact us.</p>
        )}
      </Step>

      <Step number={2} title="Print it and fill it in">
        <ul className="list-disc space-y-1.5 pl-5 text-ink-muted">
          <li>Write clearly in pen, in capital letters where you can, and complete every section that applies to you.</li>
          <li>Attach a recent passport-size photo in the box on the first page.</li>
          <li>Sign and date the declaration in section 10. Leave section 11 (office use only) empty.</li>
        </ul>
      </Step>

      <Step number={3} title="Scan or photograph every page, then upload">
        {review && !uploadsOpen ? (
          <div className="border-l-4 border-ink bg-surface-muted p-5">
            <p className="font-display font-bold">{review.title}</p>
            <p className="mt-1 text-ink-muted">{review.text}</p>
          </div>
        ) : (
          <>
            {registration.reviewStatus === 'needs-correction' && (
              <div className="mb-5 border-l-4 border-brand-yellow bg-surface-muted p-5">
                <p className="font-display font-bold">Our team asked you to correct your form</p>
                {registration.messageToCandidate && <p className="mt-1 whitespace-pre-line text-ink-muted">{registration.messageToCandidate}</p>}
                <p className="mt-2 text-sm text-ink-subtle">Upload the corrected pages, then submit again.</p>
              </div>
            )}
            <p className="mb-4 text-ink-muted">
              Lay each page flat in good light, with all four corners visible and no shadows. One photo per page is fine.
            </p>
            <RegistrationUploader token={token} uploadedCount={registration.documents.length} maxFiles={maxFiles} maxFileBytes={maxFileBytes} />
          </>
        )}

        {registration.documents.length > 0 && (
          <div className="mt-6">
            <h3 className="font-display text-sm font-bold">Uploaded files ({registration.documents.length})</h3>
            <ul className="mt-2 divide-y divide-line border-y border-line">
              {registration.documents.map((doc) => (
                <li key={doc.id} className="flex items-center gap-3 py-3 text-[0.95rem]">
                  <Icon name="check" size={18} className="shrink-0 text-success" />
                  <span className="min-w-0 flex-1 truncate">{doc.filename}</span>
                  <span className="text-sm text-ink-subtle">{fileSize(doc.size)}</span>
                  {uploadsOpen && (
                    <form action={removeUploadedDocument.bind(null, token, doc.id)}>
                      <button type="submit" className="text-sm font-semibold text-danger underline-offset-2 hover:underline">
                        Remove<span className="sr-only"> {doc.filename}</span>
                      </button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {uploadsOpen && (
          <form action={submitForm.bind(null, token)} className="mt-6">
            <Button type="submit" size="lg" disabled={registration.documents.length === 0} arrow>
              Submit my registration form
            </Button>
            <p className="mt-2 text-sm text-ink-subtle">
              {registration.documents.length === 0
                ? 'Upload your completed form first.'
                : 'Submit when every page is uploaded. Our team is then notified.'}
            </p>
          </form>
        )}
      </Step>

      <KeepPrivate />
    </Shell>
  )
}

function Shell({ title, notice, children }: { title: string; notice?: { tone: 'ok' | 'warn'; text: string }; children: React.ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-12 lg:py-16">
      <p className="font-display text-xs font-bold tracking-[0.16em] text-brand-red uppercase">Candidate registration</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>
      {notice && (
        <div role="status" className={`mt-6 border-l-4 p-4 font-medium ${notice.tone === 'ok' ? 'border-success bg-success-soft' : 'border-brand-yellow bg-surface-muted'}`}>
          {notice.text}
        </div>
      )}
      <div className="mt-6">{children}</div>
    </div>
  )
}

function Receipt({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 border-t border-line pt-8">
      <h2 className="flex items-baseline gap-3 text-xl font-extrabold">
        <span className="font-display text-brand-red tabular-nums">{number}</span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function KeepPrivate() {
  return (
    <p className="mt-12 flex gap-3 border-t border-line pt-6 text-sm text-ink-subtle">
      <Icon name="shield" size={18} className="mt-0.5 shrink-0 text-ink" />
      <span>
        This page is private to you. Bookmark it to come back later, and do not share the link. Lost it?{' '}
        <Link href={routes.registrationRecover()} className="font-semibold text-ink underline underline-offset-2">
          Get a new link
        </Link>
      </span>
    </p>
  )
}
