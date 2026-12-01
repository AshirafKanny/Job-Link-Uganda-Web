import Link from 'next/link'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import type { GuideBlock, HubGuide as Guide } from '@/content/job-hubs/types'
import { articlesRepo, servicesRepo } from '@/data'
import type { loadJobBrowseData } from '@/lib/jobs-browse'
import { routes } from '@/lib/routes'

type Props = {
  guide: Guide
  browse: Awaited<ReturnType<typeof loadJobBrowseData>>
  /** Used in headings, e.g. "Ntinda" or "restaurant". */
  subject: string
}

function Block({ block, index }: { block: GuideBlock; index: number }) {
  const id = `guide-${index}`
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-2xl font-extrabold">
        {block.heading}
      </h2>
      {'lead' in block && block.lead && <p className="mt-3 text-ink-muted">{block.lead}</p>}
      {block.kind === 'text' && (
        <div className="mt-4 space-y-4">
          {block.paragraphs.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </div>
      )}
      {block.kind === 'items' && (
        <dl className="mt-5 grid gap-5 sm:grid-cols-2">
          {block.items.map((item) => (
            <div key={item.title} className="border-t-2 border-ink pt-3">
              <dt className="font-bold">{item.title}</dt>
              <dd className="mt-1.5 text-ink-muted">{item.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {block.kind === 'checklist' && (
        <ul className="mt-4 space-y-2.5">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 bg-brand-red" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
      {block.kind === 'steps' && (
        <ol className="mt-4 space-y-3">
          {block.items.map((item, i) => (
            <li key={item} className="flex gap-4">
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center bg-brand-black font-display text-sm font-bold text-brand-yellow"
              >
                {i + 1}
              </span>
              <span className="pt-0.5">{item}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

/**
 * The editorial guide on a job hub page: sections, employer box, FAQs and
 * related links. Links are only rendered to pages that exist.
 */
export async function HubGuide({ guide, browse, subject }: Props) {
  const [service, articles] = await Promise.all([
    guide.employers.serviceSlug ? servicesRepo.getBySlug(guide.employers.serviceSlug) : null,
    Promise.all((guide.related.articles ?? []).map((slug) => articlesRepo.getBySlug(slug))),
  ])
  const locations = (guide.related.locations ?? [])
    .map((slug) => browse.locations.find((l) => l.slug === slug))
    .filter((l) => l !== undefined)
  const industries = (guide.related.industries ?? [])
    .map((slug) => browse.categories.find((c) => c.slug === slug))
    .filter((c) => c !== undefined)
  const guides = articles.filter((a) => a !== null)

  return (
    <div className="space-y-14 text-[1.0625rem] leading-relaxed">
      {guide.blocks.map((block, i) => (
        <Block key={block.heading} block={block} index={i} />
      ))}

      <section aria-labelledby="guide-employers" className="bg-brand-black p-6 text-white sm:p-8">
        <h2 id="guide-employers" className="text-2xl font-extrabold text-white">
          {guide.employers.heading}
        </h2>
        <p className="mt-3 text-white/75">{guide.employers.text}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink href={routes.hireStaff()} variant="primary" arrow>
            Request staff
          </ButtonLink>
          {service && (
            <Link href={routes.service(service.slug)} className="font-semibold text-white underline-offset-4 hover:underline">
              About our {service.title.toLowerCase()}
            </Link>
          )}
        </div>
      </section>

      {guide.faqs.length > 0 && (
        <section aria-labelledby="guide-faqs">
          <h2 id="guide-faqs" className="text-2xl font-extrabold">
            Questions about {subject} jobs
          </h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {guide.faqs.map((faq) => (
              <details key={faq.q} className="group py-4">
                <summary className="cursor-pointer list-none font-bold marker:hidden [&::-webkit-details-marker]:hidden">
                  <span className="flex items-start justify-between gap-4">
                    {faq.q}
                    <span aria-hidden="true" className="text-brand-red transition-transform group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-ink-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {(locations.length > 0 || industries.length > 0 || guides.length > 0) && (
        <nav aria-labelledby="guide-related" className="border-t border-line pt-8">
          <h2 id="guide-related" className="text-xl font-bold">
            Keep exploring
          </h2>
          <div className="mt-5 grid gap-8 sm:grid-cols-3">
            {industries.length > 0 && (
              <div>
                <h3 className="font-display text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase">By industry</h3>
                <ul className="mt-3 space-y-2">
                  {industries.map((c) => (
                    <li key={c.slug}>
                      <Link href={routes.jobCategory(c.slug)} className="font-semibold underline-offset-4 hover:underline">
                        {c.name} jobs
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {locations.length > 0 && (
              <div>
                <h3 className="font-display text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase">By location</h3>
                <ul className="mt-3 space-y-2">
                  {locations.map((l) => (
                    <li key={l.slug}>
                      <Link href={routes.jobLocation(l.slug)} className="font-semibold underline-offset-4 hover:underline">
                        Jobs in {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {guides.length > 0 && (
              <div>
                <h3 className="font-display text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase">Career guides</h3>
                <ul className="mt-3 space-y-2">
                  {guides.map((a) => (
                    <li key={a.slug}>
                      <Link href={routes.article(a.slug)} className="font-semibold underline-offset-4 hover:underline">
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <ArrowLink href={routes.jobLocations()}>All locations</ArrowLink>
            <ArrowLink href={routes.jobIndustries()}>All industries</ArrowLink>
            <ArrowLink href={routes.recruitmentSafety()}>Recruitment safety</ArrowLink>
          </div>
        </nav>
      )}
    </div>
  )
}
