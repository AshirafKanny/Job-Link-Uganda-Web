/**
 * Home hero slideshow. Photos supplied by Job Link Uganda (assets/brand/hero-slides),
 * optimised by scripts/build-hero-slides.mjs into public/images/hero/slides.
 *
 * Each slide has its own "camera move" (a slow Ken Burns zoom and drift).
 * `origin` is the point the zoom grows from: on desktop the text sits on the
 * left, so origins on the left push the people to the right, into the clear
 * part of the frame. `focus` keeps them in view when the photo is cropped.
 */
export type HeroSlide = {
  id: number
  /** object-position when the photo is cropped. */
  focus: string
  /** transform-origin of the zoom. */
  origin: string
  /** Scale at the start and end of the move (zoom in when to > from). */
  from: number
  to: number
  /** Drift across the move, as translate percentages. */
  drift: [x0: string, y0: string, x1: string, y1: string]
}

/*
 * Order matters: slide 1 is the page's main image (LCP), so it is the
 * best-quality photo. Slides 2 and 3 come from heavily compressed originals
 * (jlh1, jlh2), so their zoom is kept small to avoid magnifying artefacts;
 * replace them with camera originals to allow a stronger move.
 */
export const heroSlides: HeroSlide[] = [
  // hero1jlu: professional at her desk on the right, smiling at camera: slow push in towards her.
  { id: 1, focus: '64% 30%', origin: '66% 32%', from: 1, to: 1.12, drift: ['0%', '0%', '-1%', '0.5%'] },
  // jlh1: team meeting, two people standing on the right. Gentle move (low-quality source).
  { id: 2, focus: '100% 12%', origin: '75% 30%', from: 1, to: 1.06, drift: ['0%', '0%', '-0.75%', '0.25%'] },
  // jlh2: two staff members, centre-left; growing from the left edge carries them right. Gentle (low-quality source).
  { id: 3, focus: '48% 40%', origin: '0% 42%', from: 1.02, to: 1.08, drift: ['0.5%', '0%', '1%', '0%'] },
  // jlh3: discussion at the table, smiling woman on the right: gentle pull back.
  { id: 4, focus: '70% 38%', origin: '82% 30%', from: 1.14, to: 1.03, drift: ['-1.5%', '0.5%', '0%', '0%'] },
  // jlh4: boardroom from the door: slow push into the group, drifting right.
  { id: 5, focus: '58% 55%', origin: '62% 58%', from: 1, to: 1.12, drift: ['-1%', '0%', '1%', '-1%'] },
  // jlh5: overhead view of the table: rise up and out.
  { id: 6, focus: '50% 45%', origin: '50% 40%', from: 1.12, to: 1.02, drift: ['0%', '1.5%', '0%', '-0.5%'] },
]

export const heroSlideWidths = [828, 1280, 1600, 1920, 2560, 3200] as const
export const heroSlideSize = { width: 3200, height: 2133 } as const
/**
 * Rendered width hint for srcset. The Ken Burns zoom magnifies a photo by up
 * to ~12%, so the browser is told the image is wider than the screen and picks
 * a correspondingly sharper file.
 */
export const HERO_SIZES = '112vw'

/** How long each photo stays before the next one starts to come in (ms). */
export const HERO_SLIDE_MS = 3500
/** Cross-fade length (ms). The zoom runs through it, so motion never stops. */
export const HERO_FADE_MS = 1300

/** Tiny blurred preview of slide 1, shown instantly while it loads. */
export const heroPlaceholder =
  'data:image/webp;base64,UklGRqYAAABXRUJQVlA4IJoAAABQBQCdASogABUAPu1mqE4ppaOiMAgBMB2JYwC90A7Kv2ZkG9AAXMDeEeOeEmFfeq5+fYAA/paaTH+BUFDiIx5UuF2PoaWCui3zhSo1SzaFKjZ/s0iFjhzzryqD0NfUHrF3ndXdY1khAXJNGAK41CUmSCNosnnD5Ysyrw2TYlDstTsWsekHFdAS7WqaCPgBDXflmzYSGqPdgAAA'

const base = (id: number) => `/images/hero/slides/slide-${id}`
export const heroSlideSrc = (id: number) => `${base(id)}-1920.jpg`
export const heroSlideSrcSet = (id: number, ext: 'avif' | 'webp') =>
  heroSlideWidths.map((w) => `${base(id)}-${w}.${ext} ${w}w`).join(', ')
