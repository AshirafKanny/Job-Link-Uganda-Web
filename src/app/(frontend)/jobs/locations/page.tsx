import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { ArrowLink } from '@/components/ui/Button'
import { locationGuides } from '@/content/job-hubs/locations'
import type { LocationGroup } from '@/content/job-hubs/types'
import { loadJobBrowseData } from '@/lib/jobs-browse'
import { routes } from '@/lib/routes'
import { buildMetadata } from '@/lib/seo/metadata'

export const revalidate = 3600

export const metadata: Metadata = buildMetadata({
  title: 'Jobs by Location in Kampala and Uganda',
  description:
    'Find vacancies and local job-search guides for Kampala neighbourhoods, Greater Kampala towns and Mbarara. Each page lists open jobs and explains the local job market.',
  path: routes.jobLocations(),
})

const groups: { id: LocationGroup; title: string; text: string }[] = [
  {
    id: 'kampala',
    title: 'Kampala city',
    text: 'Neighbourhoods and trading centres within Kampala’s five divisions, where most of our vacancies are.',
  },
  {
    id: 'greater-kampala',
    title: 'Greater Kampala',
    text: 'Towns in Wakiso and Mukono districts within commuting distance of the capital.',
  },
  {
    id: 'upcountry',
    title: 'Beyond Kampala',
    text: 'Towns and cities elsewhere in Uganda where employers have asked us to recruit.',
  },
]

export default async function JobLocationsPage() {
  const browse = await loadJobBrowseData()
  const count = (slug: string) => browse.locationCounts[slug] ?? 0
  const guided = new Set(locationGuides.map((g) => g.slug))
  // Places without a guide appear only while they have open vacancies.
  const others = browse.locations.filter((l) => !guided.has(l.slug) && count(l.slug) > 0)
  const nameOf = (slug: string) => browse.locations.find((l) => l.slug === slug)?.name

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: 'Jobs', path: routes.jobs() },
          { name: 'Locations', path: routes.jobLocations() },
        ]}
        eyebrow="Jobs by location"
        title="Find jobs near you"
        lead="Where you work decides your commute, your hours and often the kind of job available. Each page below lists the vacancies we are recruiting for in that area and explains its local job market, so you can search where it makes sense for you."
      >
        <ArrowLink href={routes.jobs()}>Search all vacancies</ArrowLink>
      </PageHeader>

      <div className="container-page space-y-14 py-12 lg:py-16">
        {groups.map((group) => {
          const items = locationGuides.filter((g) => g.group === group.id && nameOf(g.slug))
          if (items.length === 0) return null
          return (
            <section key={group.id} aria-labelledby={`group-${group.id}`}>
              <h2 id={`group-${group.id}`} className="text-2xl font-extrabold">
                {group.title}
              </h2>
              <p className="mt-2 max-w-2xl text-ink-muted">{group.text}</p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={routes.jobLocation(g.slug)}
                      className="group flex h-full flex-col border border-line bg-surface p-5 transition-colors hover:border-ink"
                    >
                      <span className="text-lg font-bold group-hover:underline">Jobs in {nameOf(g.slug)}</span>
                      <span className="mt-1 text-sm text-ink-subtle">{g.where}</span>
                      <span className="mt-4 text-sm font-semibold">
                        {count(g.slug) > 0
                          ? `${count(g.slug)} open ${count(g.slug) === 1 ? 'vacancy' : 'vacancies'}`
                          : 'Local job guide'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        {others.length > 0 && (
          <section aria-labelledby="group-other">
            <h2 id="group-other" className="text-2xl font-extrabold">
              Other places with open vacancies
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              {others.map((l) => (
                <li key={l.slug}>
                  <Link href={routes.jobLocation(l.slug)} className="font-semibold underline-offset-4 hover:underline">
                    Jobs in {l.name} ({count(l.slug)})
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="max-w-2xl border-l-4 border-brand-yellow bg-surface-muted p-5 text-[0.95rem]">
          We only publish vacancies we are actively recruiting for, so some areas have no open roles at times. Looking for a
          particular kind of work instead?{' '}
          <Link href={routes.jobIndustries()} className="font-semibold underline underline-offset-4">
            Browse jobs by industry
          </Link>
          .
        </p>
      </div>
    </>
  )
}
