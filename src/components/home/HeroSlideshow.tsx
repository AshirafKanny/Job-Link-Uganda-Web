'use client'

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import {
  HERO_FADE_MS,
  HERO_SLIDE_MS,
  heroPlaceholder,
  heroSlides,
  heroSlideSize,
  heroSlideSrc,
  heroSlideSrcSet,
  HERO_SIZES,
} from '@/config/hero'



/**
 * Background slideshow for the home hero.
 *
 * - Each photo zooms and drifts slowly (Ken Burns), with its own direction.
 * - A change cross-fades with a soft bloom of light on the incoming photo and a
 *   brand-yellow light sweep across the frame.
 * - Timing is driven by the active progress segment's CSS animation: when it
 *   ends, the next photo comes in. Pausing (button, tab hidden, hero scrolled
 *   away) pauses that animation, so motion and timing always stay in step.
 * - Slide 1 is server-rendered and high priority (the page's LCP image); the
 *   others mount after it has loaded, and a change waits until the next photo
 *   is decoded, so a half-loaded image never appears.
 * - prefers-reduced-motion: no zoom, sweep or autoplay; the photos can still be
 *   changed with the controls.
 */
export function HeroSlideshow() {
  const [active, setActive] = useState(0)
  const [leaving, setLeaving] = useState<number | null>(null)
  const [cycle, setCycle] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [autoPaused, setAutoPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [mountAll, setMountAll] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const imgRefs = useRef<(HTMLImageElement | null)[]>([])
  const leaveTimer = useRef<number | undefined>(undefined)

  const paused = userPaused || autoPaused

  // Reduced motion: start paused with no zoom or light sweep. Pressing Play
  // still starts the slideshow (gentle cross-fades only) for those who want it.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setReduced(mq.matches)
      if (mq.matches) setUserPaused(true)
    }
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Pause while the hero is off-screen or the tab is hidden (saves battery and CPU).
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let visible = true
    const update = () => setAutoPaused(!visible || document.visibilityState === 'hidden')
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      update()
    })
    io.observe(root)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  // Load the other photos only once the first one is on screen.
  useEffect(() => {
    const first = imgRefs.current[0]
    const start = () => setMountAll(true)
    if (!first || first.complete) {
      const id = window.setTimeout(start, 300)
      return () => window.clearTimeout(id)
    }
    first.addEventListener('load', start, { once: true })
    const fallback = window.setTimeout(start, 2500)
    return () => {
      first.removeEventListener('load', start)
      window.clearTimeout(fallback)
    }
  }, [])

  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  // Refs so async work always sees current values, never a stale render's.
  const activeRef = useRef(0)
  const pausedRef = useRef(false)
  const requestRef = useRef(0)
  useEffect(() => {
    activeRef.current = active
    pausedRef.current = paused
  })

  const goTo = useCallback(async (next: number) => {
    // Only the latest request wins: a slower automatic change can never
    // override a photo the visitor has just picked.
    const request = ++requestRef.current
    const img = imgRefs.current[next]
    // Never reveal a photo that is still loading.
    if (img && !img.complete) await new Promise((r) => img.addEventListener('load', r, { once: true }))
    await img?.decode?.().catch(() => {})
    if (request !== requestRef.current || next === activeRef.current) return
    setLeaving(activeRef.current)
    setActive(next)
    activeRef.current = next
    setCycle((c) => c + 1)
    window.clearTimeout(leaveTimer.current)
    leaveTimer.current = window.setTimeout(() => setLeaving(null), HERO_FADE_MS + 50)
  }, [])

  const advance = useCallback(() => {
    if (!mountAll || pausedRef.current) return
    void goTo((activeRef.current + 1) % heroSlides.length)
  }, [goTo, mountAll])

  const timing = {
    '--hero-slide-ms': `${HERO_SLIDE_MS}ms`,
    '--hero-fade-ms': `${HERO_FADE_MS}ms`,
  } as CSSProperties

  return (
    <>
      {/* Mobile: a photo band at the top; desktop: the whole hero. Sits behind the text. */}
      <div
        ref={rootRef}
        aria-hidden="true"
        className="hero-slideshow absolute inset-x-0 top-0 -z-10 h-[24rem] bg-cover bg-center sm:h-[30rem] lg:inset-0 lg:h-auto"
        data-paused={paused ? '' : undefined}
        data-reduced={reduced ? '' : undefined}
        style={{ ...timing, backgroundImage: `url(${heroPlaceholder})` }}
      >
        {heroSlides.map((slide, i) => {
          const state = i === active ? 'active' : i === leaving ? 'leaving' : 'idle'
          if (i !== 0 && !mountAll) return null
          return (
            <div
              key={slide.id}
              className="hero-slide"
              data-state={state}
              data-first={i === 0 && cycle === 0 ? '' : undefined}
              style={
                {
                  '--kb-from': slide.from,
                  '--kb-to': slide.to,
                  '--kb-x0': slide.drift[0],
                  '--kb-y0': slide.drift[1],
                  '--kb-x1': slide.drift[2],
                  '--kb-y1': slide.drift[3],
                } as CSSProperties
              }
            >
              <picture>
                <source type="image/avif" srcSet={heroSlideSrcSet(slide.id, 'avif')} sizes={HERO_SIZES} />
                <source type="image/webp" srcSet={heroSlideSrcSet(slide.id, 'webp')} sizes={HERO_SIZES} />
                <img
                  ref={(el) => {
                    imgRefs.current[i] = el
                  }}
                  src={heroSlideSrc(slide.id)}
                  alt=""
                  width={heroSlideSize.width}
                  height={heroSlideSize.height}
                  loading="eager"
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  decoding="async"
                  className="hero-slide__img"
                  style={{ objectPosition: slide.focus, transformOrigin: slide.origin }}
                />
              </picture>
            </div>
          )
        })}

        {/* Light sweep and bloom on each change. Re-keyed so it replays every time. */}
        {cycle > 0 && <div key={cycle} className="hero-glint" />}

        {/* Mobile: photo band fading into black beneath it. Desktop: dark left for text, clear right for the subject. */}
        <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(13,13,13,0.05)_0%,rgba(13,13,13,0.15)_45%,rgba(13,13,13,0.85)_82%,rgb(13,13,13)_100%)] lg:bg-[linear-gradient(90deg,rgba(13,13,13,0.95)_0%,rgba(13,13,13,0.86)_32%,rgba(13,13,13,0.45)_58%,rgba(13,13,13,0.1)_100%)]" />
      </div>

      {/* Above the text layer so the buttons are always clickable. Mobile: top
          right over the photo; desktop: bottom left, aligned with the text
          (the bottom-right corner belongs to the WhatsApp button). */}
      <div className="hero-controls-wrap">
        <div className="container-page flex justify-end lg:justify-start">
          <div
            className="hero-controls"
            role="group"
            aria-label="Background photos"
            data-paused={paused ? '' : undefined}
            style={timing}
          >
            <ol className="flex items-center gap-1.5">
              {heroSlides.map((slide, i) => (
                <li key={slide.id}>
                  <button
                    type="button"
                    onClick={() => void goTo(i)}
                    aria-label={`Show photo ${i + 1} of ${heroSlides.length}`}
                    aria-current={i === active ? 'true' : undefined}
                    className="hero-segment"
                  >
                    <span
                      key={i === active ? `on-${cycle}` : 'off'}
                      className={cn(
                        'hero-segment__fill',
                        i === active && 'is-active',
                        i < active && 'is-done',
                      )}
                      onAnimationEnd={i === active ? advance : undefined}
                    />
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? 'Play background photos' : 'Pause background photos'}
              aria-pressed={userPaused}
              className="hero-playpause"
            >
              {userPaused ? (
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor">
                  <path d="M8 5.5v13l10.5-6.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor">
                  <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
