import { candidateRegistration } from '@/config/candidate-registration'
import { formatUgx } from '@/content/training'
import type { Registration } from '@/data/payload/registrations'
import { formatKampalaDateTime, renderHtml, renderText, type Layout } from './templates'

/**
 * Emails for the paid candidate registration form. Pure functions (no I/O).
 * Visitor-supplied values are escaped by renderHtml.
 */

/**
 * Receipt and private link, to the email the candidate gave at checkout. Only
 * sent after a confirmed payment, and it contains no text typed by the visitor
 * (only server-generated values), so it cannot be used to send someone else
 * arbitrary content.
 */
export function registrationPaidEmail({ registration, accessUrl, siteUrl }: { registration: Registration; accessUrl: string; siteUrl: string }) {
  const layout: Layout = {
    siteUrl,
    eyebrow: 'Payment received',
    title: 'Your Job Link Uganda registration form is ready',
    intro:
      'Thank you for your payment. Use the button below to download the candidate registration form. Print it, fill it in clearly, sign it, then scan it or take clear photos of every page and upload them on the same page. Keep this email: the link is private to you.',
    rows: [
      { label: 'Reference', value: registration.reference },
      { label: 'Amount paid', value: formatUgx(registration.payment.amount) },
      { label: 'For', value: candidateRegistration.paymentDescription },
      { label: 'Paid', value: registration.payment.paidAt ? `${formatKampalaDateTime(new Date(registration.payment.paidAt))} (Kampala time)` : null },
      { label: 'Payment method', value: registration.payment.method },
      { label: 'Confirmation code', value: registration.payment.confirmationCode },
    ],
    action: { label: 'Download and upload your form', url: accessUrl },
    footerNote:
      'This payment is for the registration form only. It does not guarantee a job or an interview. Never share your private link. If you did not make this payment, reply to this email.',
  }
  return {
    subject: `Your registration form is ready (${registration.reference}) — Job Link Uganda`,
    html: renderHtml(layout),
    text: renderText(layout),
  }
}

/** Staff notification: a candidate submitted their completed form. No document content is included. */
export function registrationSubmittedNotification({ registration, siteUrl }: { registration: Registration; siteUrl: string }) {
  const layout: Layout = {
    siteUrl,
    eyebrow: 'Candidate registration',
    title: `${registration.fullName} submitted their registration form`,
    intro: 'Open the record in the admin to review the uploaded form. The documents themselves are not attached to this email.',
    rows: [
      { label: 'Candidate', value: registration.fullName },
      { label: 'Phone', value: registration.phone },
      { label: 'Email', value: registration.email },
      { label: 'Reference', value: registration.reference },
      { label: 'Files uploaded', value: String(registration.documents.length) },
      { label: 'Submitted', value: registration.submittedAt ? `${formatKampalaDateTime(new Date(registration.submittedAt))} (Kampala time)` : null },
    ],
    action: { label: 'Open in admin', url: `${siteUrl}/admin/collections/candidate-registrations/${registration.id}` },
    footerNote:
      'Sent automatically by the Job Link Uganda website. This email contains a candidate’s personal details: do not forward it outside the team.',
  }
  return {
    subject: `Registration form submitted: ${registration.fullName} (${registration.reference})`,
    html: renderHtml(layout),
    text: renderText(layout),
  }
}
