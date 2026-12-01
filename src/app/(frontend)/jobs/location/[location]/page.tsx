import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'
import { HubGuide } from '@/components/jobs/HubGuide'
import { JobHubView } from '@/components/jobs/JobHubView'
import { overseasRecruitmentEnabled } from '@/config/features'
import { locationGuideBySlug } from '@/content/job-hubs/locations'
import { jobsRepo, taxonomyRepo } from '@/data'
import { redirectOrNotFound } from '@/lib/cms-redirect'
import { loadJobBrowseData } from '@/lib/jobs-browse'
import { parseJobFilters, type SearchParams } from '@/lib/jobs-search'
import { routes } from '@/lib/routes'
import { isJobHubIndexable } from '@/lib/seo/indexation'
import { buildMetadata } from '@/lib/seo/metadata'

type Props = { params: Promise<{ location: string }>; searchParams: Promise<SearchParams> }

const getLocation = cache(async (slug: string) => {
  const location = await taxonomyRepo.getLocation(slug)
  return location && (overseasRecruitmentEnabled || location.countryCode === 'UG') ? location : null
})

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { location: slug } = await params
  const { page } = parseJobFilters(await searchParams)
  const [location, browse] = await Promise.all([getLocation(slug), loadJobBrowseData()])
  if (!location) return { title: 'Page not found' }
  const liveJobs = browse.locationCounts[location.slug] ?? 0
  const guide = locationGuideBySlug.get(location.slug)
  return buildMetadata({
    title: guide?.metaTitle ?? `Jobs in ${location.name}: Current Vacancies`,
    description:
      guide?.metaDescription ??
      `Current job vacancies in ${location.name}, Uganda, recruited by Job Link Uganda, including hospitality roles. See requirements and how to apply.`,
    path: routes.jobLocation(location.slug),
    indexable: page === 1 && isJobHubIndexable(liveJobs, Boolean(guide)),
  })
}

export default async function JobLocationPage({ params, searchParams }: Props) {
  const { location: slug } = await params
  const { page } = parseJobFilters(await searchParams)
  const location = await getLocation(slug)
  if (!location) return redirectOrNotFound(routes.jobLocation(slug))

  const guide = locationGuideBySlug.get(location.slug)
  const [results, browse] = await Promise.all([jobsRepo.listOpen({ locationSlug: location.slug, page }), loadJobBrowseData()])
  const categoriesHere = browse.categories.filter(
    (c) => (browse.counts.byCategoryAndLocation[`${c.slug}|${location.slug}`] ?? 0) > 0,
  )

  return (
    <JobHubView
      breadcrumbs={[
        { name: 'Jobs', path: routes.jobs() },
        { name: 'Locations', path: routes.jobLocations() },
        { name: `Jobs in ${location.name}`, path: routes.jobLocation(location.slug) },
      ]}
      eyebrow={guide ? guide.where : 'Jobs by location'}
      title={guide?.h1 ?? `Jobs in ${location.name}`}
      intro={guide ? guide.intro.join('\n\n') : location.intro}
      results={results}
      basePath={routes.jobLocation(location.slug)}
      browse={browse}
      activeLocation={location.slug}
      emptyTitle={`No open vacancies in ${location.name} right now`}
      guide={guide && <HubGuide guide={guide} browse={browse} subject={location.name} />}
      related={
        categoriesHere.length > 0 && (
          <nav aria-labelledby="related-hubs" className="border-t border-line pt-8">
            <h2 id="related-hubs" className="text-xl font-bold">
              Open jobs in {location.name} by category
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              {categoriesHere.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={routes.jobCategoryInLocation(c.slug, location.slug)}
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    {c.name} jobs in {location.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )
      }
    />
  )
}
