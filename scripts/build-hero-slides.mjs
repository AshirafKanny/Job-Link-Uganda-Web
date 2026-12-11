/**
 * Builds the home hero slideshow images from the owner-supplied originals in
 * assets/brand/hero-slides. Run after replacing or adding a photo:
 *
 *   node scripts/build-hero-slides.mjs
 *
 * Output: public/images/hero/slides/slide-{n}-{width}.{avif,webp} plus a
 * 1920px JPEG fallback, and prints a tiny blurred placeholder for slide 1
 * (paste it into src/config/hero.ts). The originals are never modified.
 *
 * Quality: the slides are zoomed up to ~16% by the Ken Burns effect and shown
 * full-screen, so they are encoded generously (full colour resolution, light
 * sharpening after downscaling). Source quality still sets the ceiling: use
 * camera originals, not photos that were already compressed for the web.
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

/** Order = slide order. Slide 1 is the page's main image: use the best photo. */
const SOURCES = ['hero1jlu.jpg', 'jlh1.webp', 'jlh2 (1).webp', 'jlh3.webp', 'jlh4.webp', 'jlh5.webp']
const WIDTHS = [828, 1280, 1600, 1920, 2560, 3200]
const SRC = path.join('assets', 'brand', 'hero-slides')
const OUT = path.join('public', 'images', 'hero', 'slides')

await mkdir(OUT, { recursive: true })

for (const [i, file] of SOURCES.entries()) {
  const n = i + 1
  const input = sharp(path.join(SRC, file)).rotate()
  const meta = await input.metadata()
  for (const width of WIDTHS) {
    // Never upscale: a width larger than the original is written at the original size.
    const resized = input
      .clone()
      .resize({ width: Math.min(width, meta.width), withoutEnlargement: true, kernel: 'lanczos3' })
      .sharpen({ sigma: 0.55, m1: 0.6, m2: 2 })
    await resized
      .clone()
      .avif({ quality: 70, effort: 6, chromaSubsampling: '4:4:4' })
      .toFile(path.join(OUT, `slide-${n}-${width}.avif`))
    await resized.clone().webp({ quality: 86, smartSubsample: true, effort: 5 }).toFile(path.join(OUT, `slide-${n}-${width}.webp`))
    if (width === 1920)
      await resized.clone().jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(path.join(OUT, `slide-${n}-${width}.jpg`))
  }
  console.log(`slide ${n}: ${file} (${meta.width}×${meta.height})`)
}

const placeholder = await sharp(path.join(SRC, SOURCES[0])).resize(32).blur(1).webp({ quality: 40 }).toBuffer()
console.log(`\nplaceholder for slide 1:\ndata:image/webp;base64,${placeholder.toString('base64')}`)
