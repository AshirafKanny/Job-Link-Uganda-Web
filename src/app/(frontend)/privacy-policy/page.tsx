import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/layout/LegalPage'
import { business } from '@/config/business'
import { advertising, legal } from '@/config/legal'
import { settingsRepo } from '@/data'
import { routes } from '@/lib/routes'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = buildMetadata({
  title: 'Privacy Policy',
  description:
    'How Job Link Uganda collects, uses, shares and keeps personal information from employers, job seekers and visitors to this website.',
  path: routes.privacy(),
})

/**
 * Describes only what this website and business actually do today. Update it
 * (and legal.privacy.lastUpdated) before adding any new data collection,
 * provider, tracking or advertising.
 */
export default async function PrivacyPolicyPage() {
  const { contact, office } = await settingsRepo.get()
  const controller = business.legalName ?? business.name
  const emailLink = contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null

  return (
    <LegalPage title="Privacy policy" path={routes.privacy()} lastUpdated={legal.privacy.lastUpdated}>
      <p>
        This policy explains how {controller} (&ldquo;Job Link Uganda&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects,
        uses, shares and protects personal information. It covers this website, the forms on it, and job applications or
        enquiries you send us by email, phone or WhatsApp. We handle personal information in line with Uganda&apos;s Data
        Protection and Privacy Act, 2019.
      </p>

      <h2>Who is responsible for your information</h2>
      <p>
        {controller} is responsible for the personal information described in this policy.
        {office && (
          <>
            {' '}
            Our office is at {office.streetAddress}, {office.locality}.
          </>
        )}{' '}
        You can reach us about privacy at {emailLink ?? <Link href={routes.contact()}>the details on our contact page</Link>}
        {contact.phone && <> or on {contact.phone}</>}.
      </p>

      <h2>Information we collect</h2>
      <h3>Enquiries from employers and clients</h3>
      <p>
        Our forms for requesting staff, booking staff training and requesting casual or event staff collect: your name,
        your business or organisation name (optional for private clients), phone number, email address (optional), the
        roles or staff you need, the number of positions, location, preferred start date, and any message you add. Training
        and staffing requests also record the package or type of staff you chose and the working hours.
      </p>
      <h3>Job applications and questions from job seekers</h3>
      <p>
        This website does not have an online application form and does not store CVs. Vacancies explain how to apply,
        usually by sending a CV to our email address or by contacting us on WhatsApp or by phone. When you do, we receive
        what you choose to send: typically your name, contact details, CV, work history, education, certificates and
        references.
      </p>
      <p>
        Please send only what the vacancy asks for. Do not send your national ID number, bank details or medical
        information unless an employer formally requests them at a later stage and you have confirmed the request with us.
      </p>
      <h3>Visits to this website</h3>
      <p>
        We keep anonymous visit statistics: which pages are viewed, the type of device, and the website that referred the
        visit. These statistics contain no names, contact details or IP addresses, and visitors are counted with a code that
        changes every day, so individual visitors cannot be identified or followed over time. If your browser sends a Do Not
        Track or Global Privacy Control signal, your visit is not counted.
      </p>
      <p>
        Like any website, our hosting provider processes technical information such as IP addresses and browser details to
        deliver pages and keep the website secure.
      </p>

      <h2>How we use your information</h2>
      <ul>
        <li>To respond to your enquiry and provide the recruitment, staffing or training service you ask for.</li>
        <li>
          To consider you for the vacancy you applied for and, where your application matches, to introduce you to the
          employer recruiting for that role.
        </li>
        <li>To contact you about your enquiry or application.</li>
        <li>To protect our forms from spam and abuse, and to keep the website secure.</li>
        <li>To understand, in aggregate, which pages are useful, so we can improve the website.</li>
      </ul>
      <p>
        We use enquiry details because you asked us to respond and agreed to it when sending the form. We use application
        details because you sent them to be considered for a job. We do not sell personal information, and we never publish
        it on this website.
      </p>

      <h2>Who we share it with</h2>
      <ul>
        <li>
          <strong>Employers.</strong> If your application matches a vacancy, we share your CV and relevant details with the
          employer recruiting for that role, so they can decide whether to interview you. We do not share applications with
          employers for roles you did not apply for without asking you first.
        </li>
        <li>
          <strong>Service providers</strong> that run parts of our service for us, and only to do that:
          <ul>
            <li>Vercel, which hosts this website;</li>
            <li>Neon, which provides the database where enquiries are stored;</li>
            <li>Resend, which sends the email copy of each enquiry to our inbox and, if you give an email address, a short confirmation to you;</li>
            <li>Zoho, which provides our business email inbox;</li>
            <li>Cloudflare, which checks that form submissions come from a person (Turnstile) and stores images used on the website;</li>
            <li>WhatsApp (Meta), if you choose to contact us there.</li>
          </ul>
        </li>
        <li>
          <strong>Authorities</strong>, where the law requires it or to protect people from fraud or harm.
        </li>
      </ul>
      <p>
        Some of these providers store or process information outside Uganda, including in the European Union and the United
        States. We use established providers and share only what each one needs to provide its service.
      </p>

      <h2>Cookies and similar technologies</h2>
      <p>
        This website does not use cookies to track visitors.
        {!advertising.enabled && ' It does not show advertising.'} The anonymous statistics described above do not use
        cookies. When you send a form, Cloudflare Turnstile checks your browser to tell people from automated programs; it
        may process technical information about your device and browser for that check. Our staff sign-in uses a cookie that
        only applies to the private administration area.
      </p>
      <p>
        Photographs on some pages load from Unsplash&apos;s image service, which receives the technical information any
        website receives when your browser downloads an image (such as your IP address).
      </p>

      {advertising.enabled && (
        <>
          <h2>Advertising</h2>
          <p>
            Some pages show advertisements served by Google AdSense. Third-party vendors, including Google, use cookies to
            serve ads based on your previous visits to this website or other websites. Google&apos;s use of advertising
            cookies enables it and its partners to serve ads to you based on your visits to this and other sites on the
            internet.
          </p>
          <p>
            You can opt out of personalised advertising by visiting Google&apos;s{' '}
            <a href="https://adssettings.google.com" rel="noopener" target="_blank">
              Ads Settings
            </a>
            , or opt out of some third-party vendors&apos; use of cookies for personalised advertising at{' '}
            <a href="https://www.aboutads.info" rel="noopener" target="_blank">
              www.aboutads.info
            </a>
            . Google explains how it uses information from sites that use its services at{' '}
            <a href="https://policies.google.com/technologies/partner-sites" rel="noopener" target="_blank">
              policies.google.com/technologies/partner-sites
            </a>
            .
          </p>
          <p>Advertisements are provided by Google. They are not job vacancies and are not endorsed by Job Link Uganda.</p>
        </>
      )}

      <h2>How long we keep it</h2>
      <p>
        {legal.enquiryRetention ??
          'We keep employer enquiries only for as long as needed to respond to them and to manage any resulting recruitment, staffing or training.'}
      </p>
      <p>
        {legal.applicationRetention ??
          'We keep job applications only for as long as needed to fill the vacancy you applied for. If you would like us to keep your CV for future vacancies, or to delete it sooner, tell us.'}
      </p>
      <p>Anonymous visit statistics contain no personal information.</p>

      <h2>How we protect it</h2>
      <p>
        Enquiries are stored in a private system that only authorised Job Link Uganda staff can sign in to; they are not
        available through any public page or public interface. Connections to this website are encrypted (HTTPS). No system
        is perfectly secure, so please do not send more personal information than a vacancy or enquiry needs.
      </p>

      <h2>Your rights</h2>
      <p>Under the Data Protection and Privacy Act, 2019, you can ask us to:</p>
      <ul>
        <li>tell you what personal information we hold about you and give you a copy;</li>
        <li>correct information that is wrong or out of date;</li>
        <li>delete your information, or stop using it, where we no longer need it or have no right to keep it;</li>
        <li>stop sharing your application with employers.</li>
      </ul>
      <p>
        To make a request, contact us at {emailLink ?? <Link href={routes.contact()}>the details on our contact page</Link>}.
        We may ask you to confirm your identity before acting on it. If you are not satisfied with our response, you can
        complain to Uganda&apos;s Personal Data Protection Office (
        <a href="https://pdpo.go.ug" rel="noopener" target="_blank">
          pdpo.go.ug
        </a>
        ).
      </p>

      <h2>Children</h2>
      <p>
        This website is for adults looking for work and for employers. We do not knowingly collect personal information from
        children. If you believe a child has sent us their details, please contact us so we can delete them.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We will update this page when the way we handle personal information changes, and show the date of the latest change
        at the top. Please also read our <Link href={routes.terms()}>terms of use</Link>.
      </p>
    </LegalPage>
  )
}
