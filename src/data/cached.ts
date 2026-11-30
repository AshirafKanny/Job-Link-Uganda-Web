import 'server-only'
import { unstable_cache } from 'next/cache'
import { CONTENT_CACHE_TAG } from '@/config/cache'

/**
 * Safety net: even without a CMS change, cached reads refresh at most this
 * often. Covers what changes with time rather than with edits (vacancies
 * passing their closing date drop out of the open lists within the hour;
 * each job page still works out its own open/closed state on render).
 */
const MAX_AGE_SECONDS = 60 * 60

/**
 * Wraps every method of a read-only repository in Next's data cache.
 *
 * Why: the production database (Neon, scale-to-zero) is billed for every
 * minute it is awake. Before this, crawlers and visitors on dynamic pages
 * (/jobs filters, /hire-staff, 404 redirect lookups) queried it on every
 * request, which kept it awake around the clock and used up the monthly
 * compute allowance on 2026-11-30, taking the site down. Now the database is
 * only read when content changes or a cached entry is older than an hour.
 *
 * Results must be JSON-serialisable (the domain types are plain data). When a
 * refresh fails, the previous cached value keeps being served.
 */
export function cachedRepository<T extends object>(name: string, repo: T): T {
  const wrapped = {} as T
  for (const key of Object.keys(repo) as (keyof T & string)[]) {
    const method = repo[key]
    if (typeof method !== 'function') continue
    // Arguments are part of the cache key automatically.
    wrapped[key] = unstable_cache((...args: unknown[]) => method.apply(repo, args), ['repo', name, key], {
      tags: [CONTENT_CACHE_TAG],
      revalidate: MAX_AGE_SECONDS,
    }) as T[typeof key]
  }
  return wrapped
}
