'use client'

import Script from 'next/script'
import { useActionState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { recoverAccess, type RecoverState } from './actions'

const inputClass =
  'mt-1.5 block w-full rounded-control border border-line-strong bg-surface px-3.5 py-3 text-base text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none'

export function RecoverForm({ turnstileSiteKey }: { turnstileSiteKey: string | null }) {
  const [state, formAction, pending] = useActionState<RecoverState, FormData>(recoverAccess, { status: 'idle' })
  const values = state.status === 'error' ? state : { code: '', phone: '' }
  return (
    <form action={formAction} className="space-y-6">
      {state.status === 'error' && (
        <div role="alert" className="border-l-4 border-danger bg-surface-muted p-4 font-medium">
          {state.message}
        </div>
      )}
      <div>
        <label htmlFor="code" className="font-display text-[0.95rem] font-bold">
          Reference number or payment transaction ID
        </label>
        <p id="code-hint" className="mt-0.5 text-sm text-ink-subtle">
          Either one works. The reference looks like JLU-7F3K9Q2M and is on the payment page, your receipt and your
          email. Lost it? Use the transaction ID from the Mobile Money SMS you got when you paid.
        </p>
        <input id="code" name="code" required autoCapitalize="characters" autoComplete="off" defaultValue={values.code}
          aria-describedby="code-hint" className={inputClass} />
      </div>
      <div>
        <label htmlFor="phone" className="font-display text-[0.95rem] font-bold">
          Phone number you gave when paying
        </label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="07XX XXX XXX" defaultValue={values.phone}
          className={inputClass} />
      </div>
      {turnstileSiteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
        </>
      )}
      <button type="submit" disabled={pending}
        className="inline-flex min-h-13 items-center justify-center gap-2 rounded-control bg-brand-red px-6 font-display text-base font-bold text-white transition-colors hover:bg-brand-red-dark disabled:opacity-70">
        {pending ? 'Checking…' : 'Get my link'}
        {!pending && <Icon name="arrow-right" size={18} />}
      </button>
    </form>
  )
}
