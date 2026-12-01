'use client'

import { useEffect } from 'react'

/**
 * Focus rings are for keyboard users. Browsers sometimes also show
 * :focus-visible after a mouse or touch interaction (e.g. returning with the
 * Back button, or focus moved during navigation), which looks like a stray
 * border around whatever was clicked.
 *
 * This marks <html data-pointer> while the visitor is using a mouse, pen or
 * touch, and removes it as soon as they use the keyboard. globals.css hides
 * focus rings only while the attribute is set, so keyboard navigation always
 * keeps a visible focus indicator (WCAG 2.4.7).
 */
export function FocusModality() {
  useEffect(() => {
    const root = document.documentElement
    const pointer = () => root.setAttribute('data-pointer', '')
    const keyboard = (e: KeyboardEvent) => {
      // Modifier-only presses (e.g. Ctrl+click) are not keyboard navigation.
      if (e.metaKey || e.altKey || e.ctrlKey) return
      root.removeAttribute('data-pointer')
    }
    window.addEventListener('pointerdown', pointer, { capture: true, passive: true })
    window.addEventListener('keydown', keyboard, { capture: true })
    return () => {
      window.removeEventListener('pointerdown', pointer, { capture: true })
      window.removeEventListener('keydown', keyboard, { capture: true })
    }
  }, [])
  return null
}
