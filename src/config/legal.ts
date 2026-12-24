/**
 * Legal pages: dates and the switches that change what they disclose.
 *
 * The texts were finalised on 2026-12-01 from what the website actually does
 * (forms, email, hosting, statistics, applications by email and WhatsApp).
 * They are not a substitute for advice from a Ugandan lawyer; a legal review
 * is still recommended (see docs, AdSense readiness report).
 *
 * Update `lastUpdated` whenever the text of a page changes, and only then.
 */
export const legal = {
  privacy: { lastUpdated: '2026-12-24' },
  terms: { lastUpdated: '2026-12-01' },
  /** How long employer enquiries are kept. REQUIRES BUSINESS INPUT; null until decided. */
  enquiryRetention: null as string | null,
  /** How long CVs and job applications sent by email or WhatsApp are kept. REQUIRES BUSINESS INPUT. */
  applicationRetention: null as string | null,
  /** How long paid registration forms and their uploads are kept. REQUIRES BUSINESS INPUT; null until decided. */
  registrationRetention: null as string | null,
}

/**
 * Advertising. Keep `enabled` false until the owner has an approved Google
 * AdSense account and the ad code is actually on the site: switching it on
 * adds the Google advertising and cookie disclosures to the privacy policy.
 * Never fill in a placeholder publisher ID.
 */
export const advertising = {
  enabled: false,
  /** Google AdSense publisher ID, e.g. "pub-1234567890123456", exactly as shown in the AdSense account. */
  adsensePublisherId: null as string | null,
}
