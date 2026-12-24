import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { candidateRegistrationEnabled } from '@/config/features'
import { routes } from '@/lib/routes'
import { turnstileEnabled, turnstileSiteKey } from '@/lib/security/turnstile'
import { buildMetadata } from '@/lib/seo/metadata'
import { RecoverForm } from './RecoverForm'

export const metadata: Metadata = buildMetadata({
  title: 'Get Your Registration Form Link',
  description: 'Already paid for the Job Link Uganda candidate registration form? Get a new private link with your reference and phone number.',
  path: routes.registrationRecover(),
  indexable: false,
})

export default function RecoverRegistrationPage() {
  if (!candidateRegistrationEnabled) notFound()
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: 'Candidate registration', path: routes.candidateRegistration() },
          { name: 'Get your link', path: routes.registrationRecover() },
        ]}
        eyebrow="Candidate registration"
        title="Get your form link again"
        lead="Enter the reference from your receipt and the phone number you used. We will open a new private link for you; any older link stops working."
      />
      <div className="container-page max-w-xl py-12 lg:py-16">
        <RecoverForm turnstileSiteKey={turnstileEnabled ? turnstileSiteKey : null} />
      </div>
    </>
  )
}
