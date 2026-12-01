/**
 * Editorial guides for job hub pages (/jobs/location/[slug] and
 * /jobs/category/[slug]).
 *
 * RULES (see docs/seo/job-link-uganda-keyword-strategy.md):
 * - Every guide is written for its own place or industry. Never copy a
 *   section between guides and swap the name.
 * - No invented employers, vacancy counts, salaries or statistics. Live
 *   vacancies come only from the CMS and are shown by the page.
 * - Geography must be accurate; when unsure, leave the detail out.
 * - A guide makes its hub indexable even without open vacancies, so it must
 *   be genuinely useful on its own.
 */

export type GuideBlock =
  /** Prose section. */
  | { kind: 'text'; heading: string; paragraphs: string[] }
  /** Short labelled items: roles, employer types, skills. */
  | { kind: 'items'; heading: string; lead?: string; items: { title: string; text: string }[] }
  /** Plain checklist. */
  | { kind: 'checklist'; heading: string; lead?: string; items: string[] }
  /** Ordered steps. */
  | { kind: 'steps'; heading: string; lead?: string; items: string[] }

export type HubGuide = {
  /** CMS slug of the location or job category. */
  slug: string
  metaTitle: string
  metaDescription: string
  h1: string
  /** One or two short paragraphs under the H1. */
  intro: string[]
  blocks: GuideBlock[]
  /** What employers in this place or industry can ask us for. */
  employers: { heading: string; text: string; serviceSlug?: string }
  faqs: { q: string; a: string }[]
  related: {
    /** Location slugs (must exist in the CMS). */
    locations?: string[]
    /** Job category slugs (must exist in the CMS). */
    industries?: string[]
    /** Career article slugs (must be published). */
    articles?: string[]
  }
}

export type LocationGroup = 'kampala' | 'greater-kampala' | 'upcountry'

export type LocationGuide = HubGuide & {
  group: LocationGroup
  /** Plain, verified geographic line shown in the hub, e.g. "Nakawa Division, Kampala". */
  where: string
}

export type IndustryGuide = HubGuide & {
  /** Short line for the industries hub. */
  summary: string
}
