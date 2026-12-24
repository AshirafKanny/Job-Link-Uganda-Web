import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WhatsAppLink } from '@/components/contact/WhatsAppLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { candidateRegistrationEnabled } from '@/config/features'
import { settingsRepo } from '@/data'
import { routes } from '@/lib/routes'
import { turnstileEnabled, turnstileSiteKey } from '@/lib/security/turnstile'
import { buildMetadata } from '@/lib/seo/metadata'
import { RecoverForm } from './RecoverForm'

export const metadata: Metadata = buildMetadata({
  title: 'Get Your Registration Form Link',
  description: 'Already paid for the Job Link Uganda candidate registration form? Get your private link again with your phone number and your reference or Mobile Money transaction ID.',
  path: routes.registrationRecover(),
  indexable: false,
})

export default async function RecoverRegistrationPage() {
  if (!candidateRegistrationEnabled) notFound()
  const { contact } = await settingsRepo.get()
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: 'Candidate registration', path: routes.candidateRegistration() },
          { name: 'Get your link', path: routes.registrationRecover() },
        ]}
        eyebrow="Candidate registration"
        title="Get your form link again"
        lead="Paid already? Enter the phone number you paid with and your reference or Mobile Money transaction ID. We will open your page again so you can download the form and upload it. Any older link stops working."
      />
      <div className="container-page max-w-xl py-12 lg:py-16">
        <RecoverForm turnstileSiteKey={turnstileEnabled ? turnstileSiteKey : null} />
        <section aria-labelledby="still-stuck" className="mt-12 border-t border-line pt-8">
          <h2 id="still-stuck" className="text-lg font-extrabold">
            Still cannot get in?
          </h2>
          <p className="mt-2 text-ink-muted">
            Your payment is never lost. Contact us from the phone number you paid with and tell us your full name. Our team will check
            your payment and send you a new link to your page.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <WhatsAppLink
              number={contact.whatsappCandidates}
              message="Hello Job Link Uganda, I paid for the candidate registration form but I cannot open my page to upload it. My full name is: "
              label="WhatsApp us"
            />
            {contact.phone && (
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="font-display font-bold underline underline-offset-2">
                Call {contact.phone}
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="font-display font-bold underline underline-offset-2">
                {contact.email}
              </a>
            )}
          </div>
        </section>
      </div>
    </>
  )
}
