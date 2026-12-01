/**
 * Indexation rules for job hubs and filtered listings. They keep empty, thin
 * and duplicate filter pages out of the index (see discovery doc, Step 7).
 */

/** Category × location pages are only worth indexing with real inventory. */
export const MIN_JOBS_FOR_COMBINATION_PAGE = 3

/** Query parameters that only refine /jobs. Any of them makes the page noindex. */
export const LISTING_FILTER_PARAMS = ['q', 'type', 'sort', 'page', 'category', 'location'] as const

/**
 * /jobs/category/[c] and /jobs/location/[l]: indexable while they list at
 * least one open vacancy, OR when the hub carries a full editorial guide
 * (src/content/job-hubs). A bare listing with no vacancies is a soft-404 /
 * thin page, however good a one-line intro is; a hub with a substantial,
 * original guide is a useful page in its own right, and says honestly when
 * nothing is open. Hubs with neither still render for visitors, noindex and
 * out of the sitemap.
 */
export function isJobHubIndexable(liveJobs: number, hasGuide = false): boolean {
  return liveJobs > 0 || hasGuide
}

/** /jobs/category/[c]/location/[l] */
export function isJobCombinationIndexable(liveJobs: number): boolean {
  return liveJobs >= MIN_JOBS_FOR_COMBINATION_PAGE
}

/** Combination pages below the threshold are not rendered at all (404), not merely noindexed. */
export function shouldRenderJobCombination(liveJobs: number): boolean {
  return liveJobs > 0
}

/**
 * Listing pages (/jobs and hubs) with any refinement parameter are noindex,
 * follow, and canonicalise to the unfiltered page.
 */
export function isRefinedListing(searchParams: Record<string, string | string[] | undefined>): boolean {
  return LISTING_FILTER_PARAMS.some((key) => {
    const value = searchParams[key]
    if (key === 'page') return value !== undefined && value !== '1'
    return value !== undefined && value !== ''
  })
}
