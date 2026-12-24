import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RegistrationCheckoutForm } from '@/components/forms/RegistrationCheckoutForm'
import { PageHeader } from '@/components/layout/PageHeader'
import { ArrowLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { candidateRegistration } from '@/config/candidate-registration'
import { candidateRegistrationEnabled } from '@/config/features'
import { formatUgx } from '@/content/training'
import { pesapalConfigured } from '@/lib/payments/pesapal'
import { routes } from '@/lib/routes'
import { turnstileEnabled, turnstileSiteKey } from '@/lib/security/turnstile'
import { buildMetadata } from '@/lib/seo/metadata'

// Rendered per request: whether payment is available depends on Pesapal keys that only
// exist on the server at run time, not in the GitHub build that would pre-render the page.
export const dynamic = 'force-dynamic'

const price = formatUgx(candidateRegistration.price)

export const metadata: Metadata = buildMetadata({
  title: 'Candidate Registration Form',
  description: `Register with Job Link Uganda: pay ${price} online, download the candidate registration form, fill it in, and upload the completed form.`,
  path: routes.candidateRegistration(),
})

const steps = [
  { title: `Pay ${price}`, text: 'Pay securely online with MTN or Airtel Mobile Money, or a bank card.' },
  { title: 'Download the form', text: 'Straight after payment you get a private page to download the form. We also email you the link.' },
  { title: 'Print and fill it in', text: 'Complete every section clearly in pen, attach a recent passport photo, and sign the declaration.' },
  { title: 'Scan and upload', text: 'Scan the pages, or take clear, well-lit photos of each page, and upload them on your private page.' },
]

export default function CandidateRegistrationPage() {
  if (!candidateRegistrationEnabled) notFound()

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: 'For job seekers', path: routes.forJobSeekers() },
          { name: 'Candidate registration', path: routes.candidateRegistration() },
        ]}
        eyebrow="Register with Job Link"
        title="Candidate registration form"
        lead={`The registration form gives our recruiters the information normally found in a CV, so we can match you with suitable vacancies. Access to the form costs ${price}.`}
      />

      <div className="container-page grid gap-14 py-12 lg:grid-cols-[1fr_22rem] lg:gap-20 lg:py-16">
        <section aria-labelledby="pay-heading" className="max-w-2xl">
          <h2 id="pay-heading" className="text-2xl font-extrabold">
            Get the form
          </h2>
          <p className="mt-2 mb-8 text-ink-muted">Enter your details, then pay online with Mobile Money or a card.</p>
          {pesapalConfigured() ? (
            <RegistrationCheckoutForm priceLabel={price} turnstileSiteKey={turnstileEnabled ? turnstileSiteKey : null} />
          ) : (
            <div className="border-l-4 border-brand-yellow bg-surface-muted p-6">
              <h3 className="text-xl font-bold">Online payment is not available yet</h3>
              <p className="mt-2 text-ink-muted">Please contact us to register.</p>
              <ArrowLink href={routes.contact()} className="mt-4">
                Contact Job Link Uganda
              </ArrowLink>
            </div>
          )}

          <p className="mt-10 border-t border-line pt-6 text-[0.95rem] text-ink-muted">
            Already paid but lost your link?{' '}
            <ArrowLink href={routes.registrationRecover()}>Get your form again</ArrowLink>
          </p>
        </section>

        <aside className="space-y-10" aria-label="How registration works">
          <div>
            <h2 className="font-display text-xs font-bold tracking-[0.16em] uppercase">How it works</h2>
            <ol className="mt-4 space-y-5">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="font-display text-xl leading-none font-extrabold text-brand-red tabular-nums">{i + 1}</span>
                  <span>
                    <span className="block font-display font-bold">{step.title}</span>
                    <span className="text-[0.95rem] text-ink-muted">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t border-line pt-8">
            <h2 className="font-display text-xs font-bold tracking-[0.16em] uppercase">What the payment is for</h2>
            <p className="mt-3 flex gap-3 text-[0.95rem] text-ink-muted">
              <Icon name="wallet" size={20} className="mt-0.5 shrink-0 text-ink" />
              <span>
                {price} gives you the candidate registration form and lets you submit it to us online. It does not guarantee a job or an
                interview. You get a receipt with a reference number.
              </span>
            </p>
          </div>

          <div className="border-t border-line pt-8">
            <h2 className="font-display text-xs font-bold tracking-[0.16em] uppercase">Your information</h2>
            <p className="mt-3 flex gap-3 text-[0.95rem] text-ink-muted">
              <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-ink" />
              Your completed form is stored privately and only our recruitment team can open it. It is never published.
            </p>
            <ArrowLink href={routes.recruitmentSafety()} className="mt-3">
              How to stay safe when job hunting
            </ArrowLink>
          </div>
        </aside>
      </div>
    </>
  )
}
