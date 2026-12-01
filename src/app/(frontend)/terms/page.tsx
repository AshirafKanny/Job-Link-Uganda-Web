import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/layout/LegalPage'
import { business } from '@/config/business'
import { advertising, legal } from '@/config/legal'
import { settingsRepo } from '@/data'
import { routes } from '@/lib/routes'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = buildMetadata({
  title: 'Terms of Use',
  description:
    'The terms that apply when you use the Job Link Uganda website, apply for advertised vacancies or ask us to recruit staff.',
  path: routes.terms(),
})

export default async function TermsPage() {
  const { contact } = await settingsRepo.get()
  const name = business.legalName ?? business.name

  return (
    <LegalPage title="Terms of use" path={routes.terms()} lastUpdated={legal.terms.lastUpdated}>
      <p>
        These terms apply to your use of the {name} website at www.joblinkuganda.com. By using the website, you agree to
        them. If you do not agree, please do not use the website.
      </p>

      <h2>What this website is for</h2>
      <p>
        Job Link Uganda is a recruitment agency in Kampala. This website publishes vacancies we are recruiting for, describes
        our recruitment, staffing and training services for employers, and offers career guides for job seekers.
      </p>

      <h2>Vacancies</h2>
      <p>
        We publish vacancy details based on what employers tell us and take care to describe each role accurately. Details
        such as duties, requirements, pay and closing dates are set by the employer and can change before or during
        recruitment. Where an employer has asked us not to name them, the vacancy says so.
      </p>
      <p>
        A vacancy is open until the closing date shown on it, unless it is filled or withdrawn earlier. A vacancy marked as
        closed is no longer accepting applications. Publishing a vacancy does not guarantee an interview or a job: the
        employer decides whom to interview and hire.
      </p>

      <h2>If you apply for a job</h2>
      <ul>
        <li>Follow the application instructions on the vacancy, and send only the information it asks for.</li>
        <li>Make sure your CV and details are true and your own. Applications with false information may be withdrawn.</li>
        <li>
          Read any job offer and employment contract carefully before accepting it, and check the pay, hours and duties with
          the employer.
        </li>
        <li>
          If anyone contacts you in our name using details other than those on our{' '}
          <Link href={routes.contact()}>contact page</Link>, check with us before you reply or pay anything. Our{' '}
          <Link href={routes.recruitmentSafety()}>recruitment safety guide</Link> explains what to look out for.
        </li>
      </ul>

      <h2>If you ask us to recruit staff</h2>
      <p>
        Sending a recruitment, staffing or training request does not create a contract. We will contact you to discuss your
        needs, and the scope, fees and conditions of any service are agreed with you before work starts. Employers must give
        accurate information about the roles they want to fill and must offer work that complies with Uganda&apos;s
        employment laws.
      </p>

      <h2>Career guides</h2>
      <p>
        Our guides give general information and practical advice. They are not legal, financial or immigration advice for
        your situation. Laws, government procedures and employer practices change, so check important details with the
        official source before you rely on them. If you find a mistake, please tell us and we will correct it.
      </p>

      <h2>Using the website responsibly</h2>
      <p>You must not:</p>
      <ul>
        <li>submit false, misleading or someone else&apos;s information in our forms;</li>
        <li>use the website to send spam, advertise, or contact people for purposes unrelated to recruitment;</li>
        <li>try to access the administration area or any non-public part of the website, or disrupt how it works;</li>
        <li>copy vacancies or content in bulk, or present Job Link Uganda vacancies as your own.</li>
      </ul>

      <h2>Content and trademarks</h2>
      <p>
        The text, design and logo on this website belong to Job Link Uganda unless stated otherwise. Stock photographs from
        Unsplash are used under the Unsplash licence for illustration only; they do not show our staff, clients or
        candidates. You may share links to our pages and quote short passages with a
        link back to the source.
      </p>

      <h2>Links to other websites</h2>
      <p>
        We link to other websites, such as government services, where they help you. We are not responsible for their
        content or availability, and a link does not mean we endorse the organisation behind it.
      </p>

      {advertising.enabled && (
        <>
          <h2>Advertising</h2>
          <p>
            Some pages show advertisements provided by Google. Advertisements are clearly separated from our content. They
            are not vacancies, and Job Link Uganda does not endorse the products, services or employers they promote.
          </p>
        </>
      )}

      <h2>Limits of our responsibility</h2>
      <p>
        We work to keep the website accurate and available, but we cannot promise it will always be error-free or
        uninterrupted. To the extent the law allows, Job Link Uganda is not responsible for losses that result from relying
        on information on the website without checking it, or from decisions made by employers or candidates. Nothing in
        these terms limits rights you have under Ugandan law.
      </p>

      <h2>Privacy</h2>
      <p>
        Our <Link href={routes.privacy()}>privacy policy</Link> explains how we handle personal information.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms, and will show the date of the latest change at the top of this page. These terms are
        governed by the laws of Uganda. Questions about them can be sent to{' '}
        {contact.email ? (
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        ) : (
          <Link href={routes.contact()}>us through our contact page</Link>
        )}
        .
      </p>
    </LegalPage>
  )
}
