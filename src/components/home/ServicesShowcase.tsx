import Link from 'next/link'
import { ArrowLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { Service } from '@/domain/content/types'
import { routes } from '@/lib/routes'

const bgSrcSet = (ext: 'avif' | 'webp') =>
  [828, 1280, 1920, 2560].map((w) => `/images/sections/services-bg-${w}.${ext} ${w}w`).join(', ')

/**
 * Home "Recruitment services" section: the team photo shown clearly, with the
 * services in cards laid out side by side (4 across on desktop, 2 on tablets,
 * a swipeable row on phones). Each card is clear at the top, so the photo
 * shows through, and fades into a dark, softly blurred base that carries the
 * text (see .service-glass in globals.css). Content is unchanged: heading,
 * lead, "All services" and each service's title, summary and link.
 */
export function ServicesShowcase({ services }: { services: Service[] }) {
  return (
    <section
      aria-labelledby="services-heading"
      className="relative isolate overflow-hidden bg-brand-black py-20 text-white sm:py-28"
    >
      <picture>
        <source type="image/avif" srcSet={bgSrcSet('avif')} sizes="100vw" />
        <source type="image/webp" srcSet={bgSrcSet('webp')} sizes="100vw" />
        <img
          src="/images/sections/services-bg-1920.jpg"
          alt=""
          width={1920}
          height={1281}
          loading="lazy"
          decoding="async"
          className="services-bg absolute inset-0 -z-20 h-full w-full object-cover object-[50%_30%]"
        />
      </picture>
      {/* Light touch: dark only behind the heading at the top and along the bottom edge; the photo stays clear in between. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(11,11,14,0.82)_0%,rgba(11,11,14,0.45)_22%,rgba(11,11,14,0.08)_45%,rgba(11,11,14,0.1)_75%,rgba(11,11,14,0.55)_100%)]"
      />

      <div className="container-page">
        <div className="flex flex-col gap-6 [text-shadow:0_2px_18px_rgba(0,0,0,0.45)] sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="services-heading"
            tone="inverse"
            eyebrow="For employers"
            title="Recruitment services"
            lead="Every assignment starts with your requirements. These are the ways we can help you hire."
            data-aos="fade-up"
          />
          <ArrowLink href={routes.services()} className="shrink-0 text-brand-yellow" data-aos="fade-up">
            All services
          </ArrowLink>
        </div>

        {/* Phones and tablets: one swipeable row, so the cards stay low in the
            section and the faces in the photo remain visible above them.
            Desktop: four cards side by side, set well below the heading. */}
        <ul className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:mt-20 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:mt-44 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
          {services.map((service, i) => (
            <li
              key={service.slug}
              className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-auto"
              data-aos="fade-up"
              data-aos-delay={i * 100}
            >
              <article className="service-glass group relative flex h-full flex-col justify-end rounded-[1.75rem] pt-16">
                {/* The dark, frosted base is attached to the text itself (with a
                    short fade rising from it), so it always hugs the text and the
                    card above stays clear on every screen size. */}
                <div className="service-glass__body flex flex-col p-7 sm:p-8">
                  <h3 className="text-xl font-bold text-white">
                    <Link href={routes.service(service.slug)} className="after:absolute after:inset-0 after:rounded-[1.75rem]">
                      {service.title}
                    </Link>
                  </h3>
                  <span aria-hidden="true" className="mt-4 block h-0.5 w-10 bg-brand-yellow transition-[width] duration-500 group-hover:w-16" />
                  <p className="mt-4 leading-relaxed text-white/80">{service.summary}</p>
                  <span className="mt-7 inline-flex items-center gap-2 self-start border-b border-white/60 pb-1 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors duration-300 group-hover:border-brand-yellow group-hover:text-brand-yellow">
                    View service
                    <Icon
                      name="arrow-up-right"
                      size={15}
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
