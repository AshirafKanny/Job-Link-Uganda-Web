/**
 * Email templates. Pure functions (no I/O) so they are unit-tested.
 *
 * SECURITY: every visitor-supplied value goes through escapeHtml() before it
 * reaches the HTML body; nothing a visitor types is ever treated as markup.
 * Inline styles and tables only, because many email clients ignore <style>.
 */

const BRAND = { name: 'Job Link Uganda', red: '#d91519', ink: '#141414', muted: '#5c5c5c', line: '#e4e2dc', soft: '#f6f5f1' }

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Escapes, then keeps the visitor's line breaks. */
const multiline = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>')

export function formatKampalaDateTime(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Africa/Kampala',
  }).format(date)
}

type Row = { label: string; value: string | null | undefined; multiline?: boolean }

export type Layout = {
  siteUrl: string
  /** Small heading above the title, e.g. "New employer enquiry". */
  eyebrow: string
  title: string
  intro?: string
  rows?: Row[]
  action?: { label: string; url: string }
  footerNote: string
}

export function renderHtml({ siteUrl, eyebrow, title, intro, rows = [], action, footerNote }: Layout): string {
  const body = rows
    .filter((r) => r.value)
    .map(
      (r) => `<tr>
  <td style="padding:10px 0;border-bottom:1px solid ${BRAND.line};vertical-align:top;width:34%;font-size:13px;color:${BRAND.muted};">${escapeHtml(r.label)}</td>
  <td style="padding:10px 0 10px 12px;border-bottom:1px solid ${BRAND.line};vertical-align:top;font-size:15px;color:${BRAND.ink};">${r.multiline ? multiline(r.value!) : escapeHtml(r.value!)}</td>
</tr>`,
    )
    .join('\n')

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${BRAND.soft};font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.soft};padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-top:4px solid ${BRAND.red};">
  <tr><td style="padding:24px 28px 8px;">
    <div style="font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${BRAND.ink};">${BRAND.name.toUpperCase()}</div>
    <div style="margin-top:18px;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${BRAND.red};">${escapeHtml(eyebrow)}</div>
    <h1 style="margin:6px 0 0;font-size:22px;line-height:1.3;color:${BRAND.ink};">${escapeHtml(title)}</h1>
    ${intro ? `<p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:${BRAND.ink};">${escapeHtml(intro)}</p>` : ''}
  </td></tr>
  ${body ? `<tr><td style="padding:8px 28px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${body}</table></td></tr>` : ''}
  ${
    action
      ? `<tr><td style="padding:24px 28px 0;"><a href="${escapeHtml(action.url)}" style="display:inline-block;background:${BRAND.red};color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 20px;">${escapeHtml(action.label)}</a></td></tr>`
      : ''
  }
  <tr><td style="padding:28px;font-size:12px;line-height:1.6;color:${BRAND.muted};">
    ${escapeHtml(footerNote)}<br>
    <a href="${escapeHtml(siteUrl)}" style="color:${BRAND.muted};">${escapeHtml(siteUrl.replace(/^https?:\/\//, ''))}</a>
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`
}

export function renderText({ siteUrl, eyebrow, title, intro, rows = [], action, footerNote }: Layout): string {
  const rule = '----------------------------------------'
  const lines = [rule, BRAND.name.toUpperCase(), eyebrow, rule, '', title]
  if (intro) lines.push('', intro)
  for (const r of rows.filter((row) => row.value)) lines.push('', `${r.label}:`, r.value!)
  if (action) lines.push('', `${action.label}: ${action.url}`)
  lines.push('', rule, footerNote, siteUrl, rule)
  return lines.join('\n')
}

export type EnquiryKind = 'recruitment' | 'training' | 'staffing'

export type RecruitmentRequestEmailData = {
  id: number | string
  enquiryType: EnquiryKind
  contactName: string
  businessName: string
  phone: string
  email: string | null
  rolesNeeded: string
  numberOfPositions: number | null
  location: string | null
  preferredStartDate: string | null
  message: string | null
  serviceTitle: string | null
  /** Display name of the chosen training package, e.g. "Workplace Starter — UGX 1,200,000". */
  trainingPackageName: string | null
  /** Casual/event staffing: display name of the staff type, and expected duration or hours. */
  staffingTypeName?: string | null
  workingHours?: string | null
  sourcePath: string
  submittedAt: Date
}

/** Per-type wording; the layout and escaping are shared. */
function notificationVariant(data: RecruitmentRequestEmailData) {
  switch (data.enquiryType) {
    case 'training':
      return {
        eyebrow: 'New training enquiry',
        title: `${data.businessName} wants hospitality training`,
        subject: `NEW TRAINING ENQUIRY — ${data.businessName}`,
        rows: [
          { label: 'Training package', value: data.trainingPackageName ?? 'Not sure yet' },
          { label: 'Staff to train', value: data.rolesNeeded, multiline: true },
          { label: 'Number of staff', value: data.numberOfPositions?.toString() },
          { label: 'Training location', value: data.location },
          { label: 'Preferred start date', value: data.preferredStartDate },
          { label: 'Training needs', value: data.message, multiline: true },
        ],
      }
    case 'staffing':
      return {
        eyebrow: 'New staffing request',
        title: `${data.businessName} needs casual or event staff`,
        subject: `NEW STAFFING REQUEST — ${data.staffingTypeName ?? 'Casual & event staff'} — ${data.businessName}`,
        rows: [
          { label: 'Type of staff', value: data.staffingTypeName ?? 'Not sure yet' },
          { label: 'Event or assignment', value: data.rolesNeeded, multiline: true },
          { label: 'Number of workers', value: data.numberOfPositions?.toString() },
          { label: 'Location', value: data.location },
          { label: 'Date', value: data.preferredStartDate },
          { label: 'Duration / working hours', value: data.workingHours },
          { label: 'Additional instructions', value: data.message, multiline: true },
        ],
      }
    default:
      return {
        eyebrow: 'New employer enquiry',
        title: `${data.businessName} wants to hire staff`,
        subject: `NEW EMPLOYER INQUIRY — ${data.businessName}`,
        rows: [
          { label: 'Recruitment service', value: data.serviceTitle },
          { label: 'Roles needed', value: data.rolesNeeded, multiline: true },
          { label: 'Number of positions', value: data.numberOfPositions?.toString() },
          { label: 'Work location', value: data.location },
          { label: 'Preferred start date', value: data.preferredStartDate },
          { label: 'Message', value: data.message, multiline: true },
        ],
      }
  }
}

/** Staff notification: sent to the team inbox, Reply-To the employer when they gave an email. */
export function recruitmentRequestNotification(data: RecruitmentRequestEmailData, siteUrl: string) {
  const variant = notificationVariant(data)
  const layout: Layout = {
    siteUrl,
    eyebrow: variant.eyebrow,
    title: variant.title,
    intro: data.email
      ? `Reply to this email to answer ${data.contactName} directly.`
      : `${data.contactName} did not leave an email address. Please call them on the number below.`,
    rows: [
      { label: data.enquiryType === 'staffing' ? 'Client / organisation' : 'Business', value: data.businessName },
      { label: 'Contact person', value: data.contactName },
      { label: 'Phone', value: data.phone },
      { label: 'Email', value: data.email },
      ...variant.rows,
      { label: 'Submitted', value: `${formatKampalaDateTime(data.submittedAt)} (Kampala time)` },
      { label: 'Sent from page', value: data.sourcePath },
      { label: 'Enquiry reference', value: `#${data.id}` },
    ],
    action: { label: 'Open in admin', url: `${siteUrl}/admin/collections/recruitment-requests/${data.id}` },
    footerNote:
      'Sent automatically by the Job Link Uganda website. This email contains a client’s personal details: do not forward it outside the team.',
  }
  return {
    subject: variant.subject,
    html: renderHtml(layout),
    text: renderText(layout),
  }
}

const confirmationCopy: Record<EnquiryKind, { title: string; intro: string; subject: string }> = {
  recruitment: {
    title: 'Thank you, we have received your recruitment request',
    intro:
      'A member of the Job Link Uganda recruitment team will review your request and contact you to discuss your requirements. You can reply to this email if you need to add anything.',
    subject: 'We received your recruitment request — Job Link Uganda',
  },
  training: {
    title: 'Thank you, we have received your training request',
    intro:
      'A member of the Job Link Uganda team will contact you to discuss your team, the training you need and suitable dates. You can reply to this email if you need to add anything.',
    subject: 'We received your training request — Job Link Uganda',
  },
  staffing: {
    title: 'Thank you, we have received your staffing request',
    intro:
      'A member of the Job Link Uganda team will contact you to discuss your event or assignment, the staff you need and the arrangements. You can reply to this email if you need to add anything.',
    subject: 'We received your staffing request — Job Link Uganda',
  },
}

/**
 * Confirmation to the client. Deliberately contains NO visitor-supplied
 * text (not even their name), so the form cannot be abused to send
 * arbitrary content to someone else's inbox.
 */
export function recruitmentRequestConfirmation(siteUrl: string, enquiryType: EnquiryKind = 'recruitment') {
  const copy = confirmationCopy[enquiryType]
  const layout: Layout = {
    siteUrl,
    eyebrow: 'Enquiry received',
    title: copy.title,
    intro: copy.intro,
    footerNote: 'You are receiving this because this email address was entered on the Job Link Uganda website. If that was not you, you can ignore this email.',
  }
  return {
    subject: copy.subject,
    html: renderHtml(layout),
    text: renderText(layout),
  }
}
