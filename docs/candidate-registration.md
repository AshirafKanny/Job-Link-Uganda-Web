# Paid candidate registration form

Job seekers pay **UGX 5,000** through **Pesapal**, download the candidate registration form, print and fill it in, then scan or photograph it and upload it back. The uploads are stored in a **private Cloudflare R2 bucket**, and staff review them in the admin.

Switched off by default (`FEATURE_CANDIDATE_REGISTRATION`). While it is off, the pages return 404, the admin collection is hidden and nothing links to it.

---

## How it works

1. **`/candidate-registration`**: the candidate enters their name, phone and (optionally) email, confirms what the payment is for, and is sent to Pesapal's payment page (Mobile Money or card).
2. A record is created in **Admin → Private records → Candidate registrations** with a reference such as `JLU-7F3K9Q2M` and a private link. Only a hash of the link's secret is stored.
3. Pesapal sends the candidate back to their **private page** (`/candidate-registration/access/<secret>`). The site asks Pesapal for the payment status directly, and the payment only counts if the amount, currency and reference match. Pesapal's notification (IPN, `/payments/pesapal/ipn`) triggers the same check, so a payment is recorded even if the candidate closes the browser.
4. Once paid, the private page offers the form to download (from the private R2 bucket, `forms/`; never public) and the receipt is emailed (if the candidate gave an email and email is configured).
5. The candidate uploads PDF/JPG/PNG files (up to 15 files, 10 MB each). In production the browser sends each file straight to R2 through a link that is valid for 10 minutes. The server then checks the stored file's real type from its first bytes and deletes anything that is not a genuine PDF, JPG or PNG.
6. The candidate presses **Submit**. The status becomes *Form submitted* and the team inbox is emailed (no documents attached).
7. Staff open the record and click **Open** next to each file. Every opening is recorded in the record's **Document access log**, and the file opens through a link that expires in two minutes.

**Statuses staff set:** *In review*, *Needs correction* (the candidate can upload again and sees your *Message to the candidate*), *Registered*, *Not accepted*. Admins can also set the payment to *Paid* by hand, e.g. for a payment taken at the office.

**Getting back to the upload page (there are no accounts):**

1. **Saved link.** The pending and paid pages show a "Save this page now" box with the reference, the link, and buttons to send it to the candidate's own WhatsApp, copy it, or email it to themselves. The paid email (once Resend is configured) carries the link too.
2. **Self-service recovery:** `/candidate-registration/recover`. The phone number given at checkout, plus either the reference (JLU-…) or the payment's transaction ID (Pesapal's `confirmation_code`, normally the Mobile Money transaction ID in the payment SMS), issues a new link, and the old one stops working. It is rate-limited and gives the same message for every failure.
3. **Staff.** If both fail, the recover page tells the candidate to WhatsApp or call Job Link from the number they paid with. In the admin, open the registration and use **Issue a new private link** in the sidebar (`POST /api/candidate-registrations/:id/new-link`, recruiters and admins only). It shows the link once, with a button to send it on WhatsApp to the number on the record, and writes the action to the access log.

Uploads have no deadline: a paid candidate can upload while the review status is awaiting form or needs correction.

**Deleting a record** (admins only) also deletes its files from R2. Use this for deletion requests.

---

## Setup

### 1. Pesapal

1. Open a Pesapal merchant account (https://www.pesapal.com). The consumer key and secret are emailed to you.
2. For testing first, use Pesapal's sandbox demo keys (https://developer.pesapal.com/api3-demo-keys.txt, Uganda row) with `PESAPAL_ENV=sandbox`.
3. Set in Vercel (Production), server-only:

| Variable | Value |
|---|---|
| `PESAPAL_ENV` | `sandbox` to test, `live` for real payments |
| `PESAPAL_CONSUMER_KEY` | from Pesapal |
| `PESAPAL_CONSUMER_SECRET` | from Pesapal |
| `PESAPAL_IPN_ID` | leave empty: the site registers `https://<your domain>/payments/pesapal/ipn` itself on the first payment |

Switching from sandbox to live means changing all three of `PESAPAL_ENV`, the key and the secret together, then redeploying. Each record shows which environment it was paid in.

### 2. Private R2 bucket (Cloudflare)

In the **same Cloudflare account as `joblink-media`**:

1. **R2 → Create bucket** → name `joblink-candidate-documents`. Leave **Public access off**: no r2.dev URL and no custom domain, ever.
2. **R2 → Manage R2 API Tokens → Create API token**: *Object Read & Write*, applied to **only** `joblink-candidate-documents`. (Or add this bucket to the existing token.)
3. Bucket → **Settings → CORS Policy**:

```json
[
  {
    "AllowedOrigins": ["https://www.joblinkuganda.com", "https://joblinkuganda.com"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type"],
    "MaxAgeSeconds": 3600
  }
]
```

4. Upload the blank form into the same bucket as `forms/job-link-uganda-candidate-registration-form.docx` (and optionally `forms/job-link-uganda-candidate-registration-form.pdf`). The GitHub repository is public, so the form is **not** kept in git.
5. Set in Coolify (app `job-link-uganda-web` → Environment Variables):

| Variable | Value |
|---|---|
| `R2_PRIVATE_BUCKET` | `joblink-candidate-documents` |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | the token from step 2 (if omitted, the `S3_*` image-storage keys are used, which must then also cover this bucket) |
| `R2_ENDPOINT` | optional; defaults to `S3_ENDPOINT` (same account) |

Optional: add an R2 **lifecycle rule** on the prefix `candidate-registrations/` matching your agreed retention period.

### 3. Switch it on

1. Confirm the **PDPO registration** and record it in `src/config/business.ts` (`pdpoRegistration`). Production refuses to enable the feature without it, because the forms contain NIN, date of birth and references.
2. Check the privacy policy mentions candidate registration data, who sees it, and how long it is kept.
3. Set `FEATURE_CANDIDATE_REGISTRATION=true` in Coolify **and** as a GitHub Actions variable, then redeploy. The deployment applies the database migration `20261223_205937_candidate_registrations` automatically (`npm run ci`).
4. Make a sandbox payment end to end, then switch to live keys.

### Updating the form

Upload the new file over `forms/job-link-uganda-candidate-registration-form.docx` in the private bucket (and optionally a `.pdf` with the same name: in Word, *File → Save As → PDF*). No deploy is needed. Locally, the files in `private/candidate-registration/` (git-ignored) are used instead. When a PDF is present it is offered first, as the best format for printing.

---

## Local development

```bash
FEATURE_CANDIDATE_REGISTRATION=true     # PDPO check is waived in `next dev` only
PESAPAL_ENV=sandbox
PESAPAL_CONSUMER_KEY=…                  # sandbox demo key
PESAPAL_CONSUMER_SECRET=…
PESAPAL_IPN_ID=…                        # required locally, see below
```

Pesapal refuses to register a notification URL on `127.0.0.1`, so locally set `PESAPAL_IPN_ID` to the ID of any IPN URL registered on the sandbox account. Payments are still confirmed when you return from Pesapal. Without `R2_PRIVATE_BUCKET`, uploads are saved in `./.private-uploads/` (git-ignored). Use dummy data only.

## Files

| Path | Role |
|---|---|
| `src/config/candidate-registration.ts` | Price, upload limits |
| `src/lib/payments/pesapal.ts`, `pesapal-status.ts` | Pesapal API 3.0 client; payment-status rules (tested) |
| `src/lib/storage/private-files.ts` | Private R2 bucket: signed upload and download links |
| `src/lib/candidate-registration/` | References, tokens, validation (tested), checkout and payment service |
| `src/cms/collections/private/CandidateRegistrations.ts` | Admin collection, audited document endpoint |
| `src/app/(frontend)/candidate-registration/` | Public pages, private page, upload and download routes |
| `src/app/(frontend)/payments/pesapal/ipn/route.ts` | Pesapal notifications |
