/**
 * The paid candidate registration form. Safe to import anywhere (client or
 * server): no secrets here.
 */
export const candidateRegistration = {
  /** Price of access to the form, in whole Uganda shillings. */
  price: 5000,
  currency: 'UGX',
  /** Shown on the Pesapal checkout page and the customer's statement (max 100 characters). */
  paymentDescription: 'Job Link Uganda candidate registration form',
  uploads: {
    /** Per file. Phone photos of a page are usually 2 to 6 MB. */
    maxFileBytes: 10 * 1024 * 1024,
    /** Enough for one photo per page of the form plus supporting copies. */
    maxFiles: 15,
    /** Checked by content, not only by the name or the browser's claim. */
    types: {
      'application/pdf': 'pdf',
      'image/jpeg': 'jpg',
      'image/png': 'png',
    } as Record<string, string>,
  },
} as const

export const ACCEPTED_UPLOAD_TYPES = Object.keys(candidateRegistration.uploads.types)
