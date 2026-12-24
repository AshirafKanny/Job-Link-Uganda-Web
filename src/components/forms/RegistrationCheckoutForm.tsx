'use client'

import Link from 'next/link'
import Script from 'next/script'
import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { startRegistrationCheckout } from '@/app/(frontend)/candidate-registration/actions'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { routes } from '@/lib/routes'

type CheckoutFields = 'fullName' | 'phone' | 'email' | 'consent'
type CheckoutState =
  | { status: 'idle' }
  | { status: 'error'; message: string; fieldErrors: Partial<Record<CheckoutFields, string>>; values: Partial<Record<CheckoutFields, string>> }

type Props = { priceLabel: string; turnstileSiteKey: string | null }

const inputClass =
  'mt-1.5 block w-full rounded-control border bg-surface px-3.5 py-3 text-base text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none'

function Field({ id, label, optional, hint, error, children }: { id: CheckoutFields; label: string; optional?: boolean; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-display text-[0.95rem] font-bold">
        {label}
        {optional && <span className="ml-1.5 font-sans text-sm font-normal text-ink-subtle">(optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-ink-subtle">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-danger">
          <Icon name="info" size={16} />
          {error}
        </p>
      )}
    </div>
  )
}

/** Light browser check for instant feedback. The server validates everything again. */
function checkInBrowser(form: HTMLFormElement): Partial<Record<CheckoutFields, string>> {
  const data = new FormData(form)
  const value = (name: string) => String(data.get(name) ?? '').trim()
  const errors: Partial<Record<CheckoutFields, string>> = {}
  if (!value('fullName').includes(' ')) errors.fullName = 'Please enter your first and last name.'
  if (!/^\+?[0-9\s()-]{9,20}$/.test(value('phone'))) errors.phone = 'Please enter a valid phone number, e.g. 07XX XXX XXX or +256 7XX XXX XXX.'
  if (value('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) errors.email = 'Please enter a valid email address, or leave it empty.'
  if (data.get('consent') !== 'on') errors.consent = 'Please confirm that you understand what the payment is for.'
  return errors
}

export function RegistrationCheckoutForm({ priceLabel, turnstileSiteKey }: Props) {
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(startRegistrationCheckout, { status: 'idle' })
  const [startedAt, setStartedAt] = useState(0)
  const [clientCheck, setClientCheck] = useState<{ against: CheckoutState; errors: Partial<Record<CheckoutFields, string>> } | null>(null)
  const statusRef = useRef<HTMLDivElement>(null)

  // eslint-disable-next-line react-hooks/set-state-in-effect -- time-trap starts when the form is actually on screen
  useEffect(() => setStartedAt(Date.now()), [])
  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus()
  }, [state])

  const clientErrors = clientCheck?.against === state ? clientCheck.errors : null
  const errors = clientErrors ?? (state.status === 'error' ? state.fieldErrors : {})
  const values = state.status === 'error' ? state.values : {}
  const alertMessage = clientErrors ? 'Please check the highlighted fields.' : state.status === 'error' ? state.message : null

  function checkBeforeSending(event: FormEvent<HTMLFormElement>) {
    const fieldErrors = checkInBrowser(event.currentTarget)
    if (Object.keys(fieldErrors).length === 0) {
      setClientCheck(null)
      return
    }
    event.preventDefault()
    setClientCheck({ against: state, errors: fieldErrors })
    event.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(fieldErrors)[0]}"]`)?.focus()
  }
  const describe = (id: CheckoutFields, hint = false) => [hint && `${id}-hint`, errors[id] && `${id}-error`].filter(Boolean).join(' ') || undefined
  const invalid = (id: CheckoutFields) => (errors[id] ? true : undefined)
  const border = (id: CheckoutFields) => (errors[id] ? 'border-danger' : 'border-line-strong')

  return (
    <form action={formAction} onSubmit={checkBeforeSending} noValidate className="space-y-6">
      {alertMessage && (
        <div ref={statusRef} tabIndex={-1} role="alert" className="border-l-4 border-danger bg-surface-muted p-4 font-medium">
          {alertMessage}
        </div>
      )}

      <Field id="fullName" label="Full name" hint="As it appears on your National ID" error={errors.fullName}>
        <input id="fullName" name="fullName" autoComplete="name" required defaultValue={values.fullName}
          aria-invalid={invalid('fullName')} aria-describedby={describe('fullName', true)} className={cn(inputClass, border('fullName'))} />
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="phone" label="Phone number" error={errors.phone}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" required placeholder="07XX XXX XXX" defaultValue={values.phone}
            aria-invalid={invalid('phone')} aria-describedby={describe('phone')} className={cn(inputClass, border('phone'))} />
        </Field>
        <Field id="email" label="Email" optional hint="We email your receipt and private link" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" defaultValue={values.email}
            aria-invalid={invalid('email')} aria-describedby={describe('email', true)} className={cn(inputClass, border('email'))} />
        </Field>
      </div>

      {/* Spam traps: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_website">Leave this field empty</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="startedAt" value={startedAt} />

      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consent" required aria-invalid={invalid('consent')} aria-describedby={describe('consent')}
            className="mt-1 size-5 shrink-0 accent-brand-red" />
          <span className="text-[0.95rem] text-ink-muted">
            I understand that the {priceLabel} payment is for the candidate registration form only and does not guarantee a job or an
            interview, and I agree that Job Link Uganda may use my details as described in the{' '}
            <Link href={routes.privacy()} className="font-semibold text-ink underline underline-offset-2">
              privacy policy
            </Link>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="consent-error" className="mt-1.5 text-sm font-medium text-danger">
            {errors.consent}
          </p>
        )}
      </div>

      {turnstileSiteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
        </>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-control bg-brand-red px-6 font-display text-base font-bold text-white transition-colors hover:bg-brand-red-dark disabled:opacity-70 sm:w-auto"
      >
        {pending ? 'Taking you to the payment page…' : `Pay ${priceLabel} online`}
        {!pending && <Icon name="arrow-right" size={18} />}
      </button>
      <p className="text-sm text-ink-subtle">
        Pay with MTN or Airtel Mobile Money, or a bank card, on a secure payment page (run by our payment partner, Pesapal). You then come straight back here to download the form.
      </p>
    </form>
  )
}
