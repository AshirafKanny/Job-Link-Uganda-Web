import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { ArrowLink } from '@/components/ui/Button'
import { industryGuides } from '@/content/job-hubs/industries'
import { loadJobBrowseData } from '@/lib/jobs-browse'
import { routes } from '@/lib/routes'
import { buildMetadata } from '@/lib/seo/metadata'

export const revalidate = 3600

export const metadata: Metadata = buildMetadata({
  title: 'Jobs by Industry in Uganda',
  description:
    'Browse jobs by industry in Uganda: hospitality, hotels, restaurants, kitchens, cafés, sales, office, retail, cleaning and driving, each with open vacancies and a guide.',
  path: routes.jobIndustries(),
})

const sections: { id: string; title: string; text: string; slugs: string[] }[] = [
  {
    id: 'hospitality',
    title: 'Hospitality',
    text: 'Our specialism: hotels, restaurants, kitchens, cafés and bars in Kampala and beyond.',
    slugs: ['hospitality', 'hotel', 'restaurant', 'kitchen', 'bar-and-cafe'],
  },
  {
    id: 'business',
    title: 'Business, retail and services',
    text: 'Customer-facing, office and support roles across many kinds of employer.',
    slugs: ['sales', 'retail', 'office-and-administration', 'cleaning-and-facilities', 'driving-and-delivery'],
  },
]

export default async function JobIndustriesPage() {
  const browse = await loadJobBrowseData()
  const count = (slug: string) => browse.categoryCounts[slug] ?? 0
  const exists = (slug: string) => browse.categories.some((c) => c.slug === slug)
  const guideBySlug = new Map(industryGuides.map((g) => [g.slug, g]))
  const listed = new Set(sections.flatMap((s) => s.slugs))
  // Categories without a guide appear only while they have open vacancies.
  const others = browse.categories.filter((c) => !listed.has(c.slug) && count(c.slug) > 0)

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { name: 'Jobs', path: routes.jobs() },
          { name: 'Industries', path: routes.jobIndustries() },
        ]}
        eyebrow="Jobs by industry"
        title="Find jobs in your line of work"
        lead="Each industry hires for different skills and checks different things. These pages list our open vacancies by type of work and explain what employers in each field look for, from a first job to a management role."
      >
        <ArrowLink href={routes.jobs()}>Search all vacancies</ArrowLink>
      </PageHeader>

      <div className="container-page space-y-14 py-12 lg:py-16">
        {sections.map((section) => {
          const items = section.slugs.flatMap((slug) => {
            const guide = guideBySlug.get(slug)
            return guide && exists(slug) ? [guide] : []
          })
          if (items.length === 0) return null
          return (
            <section key={section.id} aria-labelledby={`industries-${section.id}`}>
              <h2 id={`industries-${section.id}`} className="text-2xl font-extrabold">
                {section.title}
              </h2>
              <p className="mt-2 max-w-2xl text-ink-muted">{section.text}</p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={routes.jobCategory(g.slug)}
                      className="group flex h-full flex-col border border-line bg-surface p-5 transition-colors hover:border-ink"
                    >
                      <span className="text-lg font-bold group-hover:underline">{g.h1}</span>
                      <span className="mt-1 text-sm text-ink-muted">{g.summary}</span>
                      <span className="mt-4 text-sm font-semibold">
                        {count(g.slug) > 0
                          ? `${count(g.slug)} open ${count(g.slug) === 1 ? 'vacancy' : 'vacancies'}`
                          : 'Industry guide'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        {others.length > 0 && (
          <section aria-labelledby="industries-other">
            <h2 id="industries-other" className="text-2xl font-extrabold">
              Other categories with open vacancies
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              {others.map((c) => (
                <li key={c.slug}>
                  <Link href={routes.jobCategory(c.slug)} className="font-semibold underline-offset-4 hover:underline">
                    {c.name} jobs ({count(c.slug)})
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="max-w-2xl border-l-4 border-brand-yellow bg-surface-muted p-5 text-[0.95rem]">
          Employers: if you need staff in any of these fields,{' '}
          <Link href={routes.hireStaff()} className="font-semibold underline underline-offset-4">
            send us a recruitment request
          </Link>{' '}
          or see{' '}
          <Link href={routes.services()} className="font-semibold underline underline-offset-4">
            our recruitment services
          </Link>
          .
        </p>
      </div>
    </>
  )
}
