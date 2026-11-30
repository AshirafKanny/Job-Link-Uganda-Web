import 'server-only'
import { cachedRepository } from './cached'
import {
  payloadArticlesRepository,
  payloadRedirectsRepository,
  payloadServicesRepository,
  payloadTaxonomyRepository,
} from './payload/content'
import { payloadAnalyticsRepository } from './payload/analytics'
import { payloadEnquiriesRepository } from './payload/enquiries'
import { payloadJobsRepository } from './payload/jobs'
import { payloadSettingsRepository } from './payload/settings'
import type {
  AnalyticsRepository,
  ArticlesRepository,
  EnquiriesRepository,
  JobsRepository,
  RedirectsRepository,
  ServicesRepository,
  SettingsRepository,
  TaxonomyRepository,
} from './repositories'

/**
 * The website's only entry point to content. To change CMS, database or
 * storage, provide new implementations of the repository interfaces here;
 * pages and components do not change.
 *
 * Content reads go through Next's data cache (see ./cached.ts) so the database
 * sleeps between CMS changes; writes (enquiries, analytics) never do.
 */
export const jobsRepo: JobsRepository = cachedRepository('jobs', payloadJobsRepository)
export const taxonomyRepo: TaxonomyRepository = cachedRepository('taxonomy', payloadTaxonomyRepository)
export const servicesRepo: ServicesRepository = cachedRepository('services', payloadServicesRepository)
export const articlesRepo: ArticlesRepository = cachedRepository('articles', payloadArticlesRepository)
export const redirectsRepo: RedirectsRepository = cachedRepository('redirects', payloadRedirectsRepository)
export const settingsRepo: SettingsRepository = cachedRepository('settings', payloadSettingsRepository)
export const enquiriesRepo: EnquiriesRepository = payloadEnquiriesRepository
export const analyticsRepo: AnalyticsRepository = payloadAnalyticsRepository

export type { AnalyticsSummary, SitemapEntry } from './repositories'
