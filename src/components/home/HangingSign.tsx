'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { routes } from '@/lib/routes'

/**
 * "JOBS" sign hanging from a nail in the top-right corner of the home hero.
 *
 * Motion is a small physics simulation, not a looped keyframe, so it never
 * repeats visibly:
 * - On load the sign drops in on its cord, overshoots and settles (spring).
 * - It swings as a damped pendulum, kept gently moving by a soft "breeze"
 *   made of two slow, unrelated sine waves.
 * - Brushing past it with the pointer gives it a push in that direction.
 * - A slight 3D turn follows the swing speed, and a sheen slides across the
 *   board as it tilts.
 *
 * Runs only while the hero is on screen and the tab is visible. With
 * prefers-reduced-motion the sign simply hangs still. The sign links to the
 * jobs page.
 */
export function HangingSign() {
  const swingRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const state = useRef({ angle: -16, velocity: 0, drop: -1, dropVelocity: 0 })

  useEffect(() => {
    const swing = swingRef.current
    const root = rootRef.current
    if (!swing || !root) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      swing.style.transform = 'none'
      return
    }

    // Pendulum: period ~1.7 s, light damping, gentle two-wave breeze.
    const omega = (2 * Math.PI) / 1.7
    const damping = 2 * 0.12 * omega
    const MAX = 28
    const s = state.current
    let raf = 0
    let last = 0
    let running = false
    const start = performance.now()

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const t = (now - start) / 1000

      const breeze = 15 * Math.sin(t * 1.13) + 8 * Math.sin(t * 0.47 + 1.3)
      s.velocity += (-omega * omega * s.angle - damping * s.velocity + breeze) * dt
      s.angle = Math.max(-MAX, Math.min(MAX, s.angle + s.velocity * dt))

      // Drop-in: a stiffer spring on the vertical position (-1 = above, 0 = hanging).
      s.dropVelocity += (-170 * s.drop - 15 * s.dropVelocity) * dt
      s.drop += s.dropVelocity * dt

      const turn = Math.max(-18, Math.min(18, s.velocity * 0.22))
      swing.style.transform = `translate3d(0, ${(s.drop * 140).toFixed(2)}%, 0) rotate(${s.angle.toFixed(3)}deg) rotateY(${turn.toFixed(2)}deg)`
      swing.style.setProperty('--sheen', `${(50 + s.angle * 2.2).toFixed(1)}%`)
      raf = requestAnimationFrame(frame)
    }

    const run = () => {
      if (running) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    let visible = true
    const update = () => (visible && document.visibilityState === 'visible' ? run() : stop())
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      update()
    })
    io.observe(root)
    document.addEventListener('visibilitychange', update)

    // A brush of the pointer pushes the sign the way the pointer is moving.
    const push = (e: PointerEvent) => {
      const kick = Math.max(-150, Math.min(150, e.movementX * 7))
      s.velocity += kick || (e.offsetX < swing.offsetWidth / 2 ? 70 : -70)
    }
    swing.addEventListener('pointerenter', push)

    return () => {
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
      swing.removeEventListener('pointerenter', push)
    }
  }, [])

  return (
    <div ref={rootRef} className="hanging-sign">
      {/* The nail does not move; everything below it swings. */}
      <span aria-hidden="true" className="hanging-sign__nail" />
      <div ref={swingRef} className="hanging-sign__swing">
        <svg
          aria-hidden="true"
          className="hanging-sign__cord"
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
        >
          <path d="M50 1 L16 39 M50 1 L84 39" />
        </svg>
        <Link href={routes.jobs()} className="hanging-sign__board" aria-label="Browse current jobs">
          <span aria-hidden="true" className="hanging-sign__ring hanging-sign__ring--left" />
          <span aria-hidden="true" className="hanging-sign__ring hanging-sign__ring--right" />
          <picture>
            <source
              type="image/avif"
              srcSet="/images/hero/jobs-sign-320.avif 320w, /images/hero/jobs-sign-640.avif 640w"
              sizes="(min-width: 1024px) 15rem, (min-width: 640px) 7.5rem, 6rem"
            />
            <source
              type="image/webp"
              srcSet="/images/hero/jobs-sign-320.webp 320w, /images/hero/jobs-sign-640.webp 640w"
              sizes="(min-width: 1024px) 15rem, (min-width: 640px) 7.5rem, 6rem"
            />
            <img
              src="/images/hero/jobs-sign-640.webp"
              alt=""
              width={640}
              height={291}
              decoding="async"
              draggable={false}
            />
          </picture>
          <span aria-hidden="true" className="hanging-sign__sheen" />
        </Link>
      </div>
    </div>
  )
}
