import type { CollectionConfig, Endpoint, FieldAccess } from 'payload'
import { candidateRegistrationEnabled } from '../../../config/features'
import { deleteFile, readLocalFile, signedDownloadUrl, storageMode } from '../../../lib/storage/private-files'
import { generateAccessToken, hashAccessToken } from '../../../lib/candidate-registration/core'
import { routes } from '../../../lib/routes'
import { site } from '../../../config/site'
import { canManageRecruitment, hasRole, isAdmin, isAdminField, nobody, recruitmentField } from '../../access'

/**
 * PRIVATE — paid candidate registration forms.
 *
 * One record per candidate who starts paying for the registration form: the
 * Pesapal payment, then the completed form they scan and upload. The uploads
 * hold sensitive personal data (NIN, date of birth, contacts, references), so:
 *   - recruiters and admins only; no public API access (records are written by
 *     validated server code through the Local API);
 *   - the files live in a PRIVATE Cloudflare R2 bucket, never in `media`, and
 *     open only through the access-checked endpoint below, which records who
 *     opened what and redirects to a link that expires within two minutes;
 *   - deleting a record deletes its files (deletion on request).
 *
 * Always registered so the database schema is the same everywhere; hidden from
 * the admin while FEATURE_CANDIDATE_REGISTRATION is off.
 */

const readOnly = { readOnly: true }
const hiddenField: FieldAccess = () => false

type StoredDocument = { id?: string | null; key?: string | null; filename?: string | null; contentType?: string | null }
type AccessLogEntry = { user?: number | string | null; action?: string | null; at?: string | null }

/** GET /api/candidate-registrations/:id/documents/:documentId — opens one uploaded file for staff. */
const openDocumentEndpoint: Endpoint = {
  path: '/:id/documents/:documentId',
  method: 'get',
  handler: async (req) => {
    if (!hasRole(req, 'admin', 'recruiter')) {
      return Response.json({ error: 'Sign in to the admin as a recruiter or administrator.' }, { status: 403 })
    }
    const id = String(req.routeParams?.id ?? '')
    const documentId = String(req.routeParams?.documentId ?? '')
    const doc = await req.payload
      .findByID({ collection: 'candidate-registrations', id, depth: 0, overrideAccess: true, req })
      .catch(() => null)
    const file = (doc?.documents as StoredDocument[] | undefined)?.find((d) => d.id === documentId)
    if (!doc || !file?.key) return Response.json({ error: 'Document not found.' }, { status: 404 })

    // Audit trail: who opened which file, and when. Kept to the latest 200 entries.
    const log = ((doc.accessLog as AccessLogEntry[] | undefined) ?? []).map(({ user, action, at }) => ({
      user: typeof user === 'object' && user !== null ? (user as { id: number | string }).id : user,
      action,
      at,
    }))
    await req.payload.update({
      collection: 'candidate-registrations',
      id,
      overrideAccess: true,
      context: { skipRegistrationHooks: true },
      data: {
        accessLog: [
          ...log,
          { user: req.user!.id, action: `Opened ${file.filename ?? 'a document'}`, at: new Date().toISOString() },
        ].slice(-200) as never,
      },
    })

    const filename = file.filename ?? 'document'
    if (storageMode() === 'r2') {
      return new Response(null, {
        status: 302,
        headers: { Location: await signedDownloadUrl(file.key, filename), 'Cache-Control': 'private, no-store' },
      })
    }
    try {
      const data = await readLocalFile(file.key)
      return new Response(new Uint8Array(data), {
        headers: {
          'Content-Type': file.contentType ?? 'application/octet-stream',
          'Content-Disposition': `inline; filename="${filename.replace(/[^\w.\- ]+/g, '_')}"`,
          'Cache-Control': 'private, no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    } catch {
      return Response.json({ error: 'The file is missing from storage.' }, { status: 404 })
    }
  },
}

/**
 * POST /api/candidate-registrations/:id/new-link — staff issue a new private
 * link for a candidate who lost theirs (after checking who they are). The old
 * link stops working. The link is returned once and never stored; issuing it
 * is recorded in the access log.
 */
const newLinkEndpoint: Endpoint = {
  path: '/:id/new-link',
  method: 'post',
  handler: async (req) => {
    if (!hasRole(req, 'admin', 'recruiter')) {
      return Response.json({ error: 'Sign in to the admin as a recruiter or administrator.' }, { status: 403 })
    }
    const id = String(req.routeParams?.id ?? '')
    const doc = await req.payload
      .findByID({ collection: 'candidate-registrations', id, depth: 0, overrideAccess: true, req })
      .catch(() => null)
    if (!doc) return Response.json({ error: 'Registration not found.' }, { status: 404 })

    const token = generateAccessToken()
    const log = ((doc.accessLog as AccessLogEntry[] | undefined) ?? []).map(({ user, action, at }) => ({
      user: typeof user === 'object' && user !== null ? (user as { id: number | string }).id : user,
      action,
      at,
    }))
    await req.payload.update({
      collection: 'candidate-registrations',
      id,
      overrideAccess: true,
      context: { skipRegistrationHooks: true },
      data: {
        accessTokenHash: hashAccessToken(token),
        accessLog: [...log, { user: req.user!.id, action: 'Issued a new private link', at: new Date().toISOString() }].slice(-200) as never,
      },
    })
    return Response.json(
      { url: `${site.url}${routes.registrationAccess(token)}`, reference: doc.reference, phone: doc.phone },
      { headers: { 'Cache-Control': 'private, no-store' } },
    )
  },
}

export const CandidateRegistrations: CollectionConfig = {
  slug: 'candidate-registrations',
  labels: { singular: 'Candidate registration', plural: 'Candidate registrations' },
  admin: {
    useAsTitle: 'fullName',
    group: 'Private records',
    hidden: !candidateRegistrationEnabled,
    defaultColumns: ['fullName', 'reference', 'reviewStatus', 'phone', 'createdAt'],
    listSearchableFields: ['fullName', 'reference', 'phone', 'email'],
    description:
      'Job seekers who paid for the registration form, and the completed forms they uploaded. Contains sensitive personal data: open documents only when needed.',
  },
  access: { read: canManageRecruitment, create: nobody, update: canManageRecruitment, delete: isAdmin },
  endpoints: [openDocumentEndpoint, newLinkEndpoint],
  hooks: {
    afterDelete: [
      async ({ doc, req }) => {
        // Deletion on request removes the files too, not just the record.
        for (const file of (doc.documents as StoredDocument[] | undefined) ?? []) {
          if (!file.key) continue
          await deleteFile(file.key).catch((error: unknown) =>
            req.payload.logger.error(`[registration] Could not delete a stored file of record ${doc.id}: ${(error as Error).message}`),
          )
        }
      },
    ],
  },
  fields: [
    {
      name: 'reference',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { ...readOnly, position: 'sidebar', description: 'Quoted by the candidate. Printed on their receipt.' },
    },
    {
      name: 'reviewStatus',
      label: 'Registration status',
      type: 'select',
      required: true,
      defaultValue: 'awaiting-payment',
      options: [
        { label: 'Awaiting payment', value: 'awaiting-payment' },
        { label: 'Paid, awaiting form', value: 'awaiting-form' },
        { label: 'Form submitted', value: 'submitted' },
        { label: 'In review', value: 'in-review' },
        { label: 'Needs correction', value: 'needs-correction' },
        { label: 'Registered', value: 'approved' },
        { label: 'Not accepted', value: 'rejected' },
      ],
      admin: {
        position: 'sidebar',
        description: '"Needs correction" lets the candidate upload again and shows them your message below.',
      },
    },
    {
      name: 'messageToCandidate',
      label: 'Message to the candidate',
      type: 'textarea',
      maxLength: 600,
      admin: {
        position: 'sidebar',
        description: 'Shown on the candidate’s private page, e.g. what to correct. Do not include other people’s details.',
      },
    },
    { name: 'internalNotes', type: 'textarea', admin: { position: 'sidebar', description: 'Staff only.' } },

    { name: 'fullName', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', required: true },
        { name: 'email', type: 'email' },
      ],
    },
    {
      name: 'consent',
      type: 'checkbox',
      required: true,
      admin: { ...readOnly, description: 'Confirmed what the payment is for and agreed to the privacy policy at checkout.' },
    },
    {
      name: 'submittedAt',
      label: 'Form submitted',
      type: 'date',
      admin: { ...readOnly, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'privateLink',
      label: 'Private link',
      type: 'ui',
      admin: { position: 'sidebar', components: { Field: '/cms/admin/registration/RegistrationNewLink#RegistrationNewLink' } },
    },
    {
      name: 'documentLinks',
      label: 'Uploaded documents',
      type: 'ui',
      admin: { components: { Field: '/cms/admin/registration/RegistrationDocuments#RegistrationDocuments' } },
    },
    {
      name: 'documents',
      type: 'array',
      access: { update: hiddenField },
      admin: { hidden: true },
      fields: [
        // Storage key in the private bucket: never shown, never sent to the browser.
        { name: 'key', type: 'text', required: true, access: { read: recruitmentField } },
        { name: 'filename', type: 'text', required: true },
        { name: 'contentType', type: 'text', required: true },
        { name: 'size', type: 'number', required: true },
        { name: 'uploadedAt', type: 'date', required: true },
      ],
    },
    {
      name: 'payment',
      type: 'group',
      admin: { description: 'Filled in from Pesapal. The status is checked with Pesapal, never taken from the browser.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'status',
              type: 'select',
              required: true,
              defaultValue: 'pending',
              options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Paid', value: 'paid' },
                { label: 'Failed', value: 'failed' },
                { label: 'Reversed', value: 'reversed' },
              ],
              // Admins may record a payment taken another way (e.g. at the office).
              access: { update: isAdminField },
            },
            { name: 'amount', type: 'number', required: true, admin: readOnly },
            { name: 'currency', type: 'text', required: true, defaultValue: 'UGX', admin: readOnly },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'paidAt', type: 'date', admin: { ...readOnly, date: { pickerAppearance: 'dayAndTime' } } },
            { name: 'method', label: 'Payment method', type: 'text', admin: readOnly },
            { name: 'account', label: 'Paid from', type: 'text', admin: { ...readOnly, description: 'Masked by Pesapal.' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'confirmationCode', type: 'text', admin: readOnly },
            { name: 'merchantReference', type: 'text', index: true, admin: readOnly },
            { name: 'orderTrackingId', label: 'Pesapal order tracking ID', type: 'text', index: true, admin: readOnly },
          ],
        },
        { name: 'attempts', type: 'number', defaultValue: 0, admin: readOnly },
        { name: 'statusDescription', label: 'Pesapal status', type: 'text', admin: readOnly },
        { name: 'problem', type: 'text', admin: { ...readOnly, description: 'Set when Pesapal reported a payment that did not match the order.' } },
        {
          type: 'row',
          fields: [
            { name: 'lastCheckedAt', type: 'date', admin: { ...readOnly, date: { pickerAppearance: 'dayAndTime' } } },
            { name: 'receiptEmailedAt', label: 'Receipt emailed', type: 'date', admin: { ...readOnly, date: { pickerAppearance: 'dayAndTime' } } },
          ],
        },
        { name: 'environment', type: 'text', admin: { ...readOnly, description: 'sandbox (test) or live.' } },
      ],
    },
    {
      // Only the hash of the candidate's private link: a database leak exposes no working links.
      name: 'accessTokenHash',
      type: 'text',
      required: true,
      index: true,
      access: { read: hiddenField, update: hiddenField },
      admin: { hidden: true },
    },
    {
      name: 'accessLog',
      label: 'Document access log',
      type: 'array',
      access: { update: hiddenField },
      admin: { readOnly: true, initCollapsed: true, description: 'Every time a staff member opened an uploaded document.' },
      fields: [
        { name: 'user', type: 'relationship', relationTo: 'users' },
        { name: 'action', type: 'text' },
        { name: 'at', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
  ],
}
