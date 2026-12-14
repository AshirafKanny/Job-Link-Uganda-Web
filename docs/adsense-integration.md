# Google AdSense: integration plan for Job Link Uganda

Status on 2026-12-15: **site under review. No ads, no AdSense script, no advertising cookies on the site.**
Publisher ID (confirmed by the owner from the AdSense account): `pub-9213037283229894`.

## Already in place (before approval)

| Item | Where | Notes |
|---|---|---|
| ads.txt | `public/ads.txt` → `https://www.joblinkuganda.com/ads.txt` | One line: `google.com, pub-9213037283229894, DIRECT, f08c47fec0942fa0`. The apex `joblinkuganda.com/ads.txt` redirects (308) to www; redirects within the same root domain are valid under the IAB ads.txt spec. |
| Privacy policy | `src/app/(frontend)/privacy-policy/page.tsx` | "Advertising" section is always shown: explains Google/third-party advertising cookies, personalised vs non-personalised ads, consent, opt-outs (Google Ads Settings, aboutads.info) and Google's partner-sites page, and states that **no ads run yet**. |
| Terms of use | `src/app/(frontend)/terms/page.tsx` | Advertising paragraph appears automatically when ads are switched on. |
| Switch | `src/config/legal.ts` → `advertising.enabled` (false) | Turning it on changes the policy wording to "Some pages show advertisements". Do this only in the same release that adds the script. |
| No CSP header | `next.config.ts` | Nothing blocks `pagead2.googlesyndication.com`. If a Content-Security-Policy is added later, allow Google's ad domains. |

## After approval: exact changes (one pull request)

1. **Config** (`src/config/legal.ts`):
   ```ts
   export const advertising = {
     enabled: true,
     adsensePublisherId: 'pub-9213037283229894',
   }
   ```
   and set `legal.privacy.lastUpdated` to the release date (the policy text changes when `enabled` flips).

2. **Script component** `src/components/ads/AdSenseScript.tsx` (new):
   ```tsx
   import Script from 'next/script'
   import { advertising } from '@/config/legal'

   /** Loads AdSense once, site-wide, only when advertising is switched on. */
   export function AdSenseScript() {
     if (!advertising.enabled || !advertising.adsensePublisherId) return null
     return (
       <Script
         id="adsbygoogle-init"
         strategy="afterInteractive"
         crossOrigin="anonymous"
         src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${advertising.adsensePublisherId}`}
       />
     )
   }
   ```
   Render it **once**, in `src/app/(frontend)/layout.tsx` only (never in the `(payload)` admin layout). `afterInteractive` keeps it off the critical path, so it does not delay the hero image.

3. **Consent (required before serving in the EEA, UK and Switzerland)**: in AdSense → Privacy & messaging, publish Google's certified consent message (GDPR) for this site. No code change; Google injects it with the script.

4. **Ad placements**: prefer **manual ad units** over Auto ads, so ads never land next to application controls:

   | Allowed | Not allowed |
   |---|---|
   | Inside career articles, after the 3rd paragraph and before the "About this guide" note | Job pages (`/jobs/[slug]`), especially near "How to apply" or the WhatsApp button |
   | Between rows on `/career-resources` and article category pages | Forms: `/hire-staff`, `/hospitality-training/book`, casual-staffing request, contact |
   | Below the guide on location/industry pages, above "Keep exploring" | Header, hero, navigation, footer, as sticky/floating units |

   Each unit: a small "Advertisement" label above it, reserved height (prevents layout shift), clear spacing from links and buttons.

   If Auto ads are used instead: exclude the pages in the right-hand column (AdSense → Ads → By site → Page exclusions), and **turn off anchor and vignette ads**. An anchor ad would sit on top of the floating WhatsApp button on phones.

5. **Verify after deploy**: the script loads once (DevTools → Network: one `adsbygoogle.js`); no ads on excluded pages; the consent message shows for an EEA visitor (AdSense preview); privacy policy shows the "Some pages show advertisements" wording; `/ads.txt` still returns 200.

## Do not

- Add the script, ad units or `advertising.enabled = true` before AdSense approves the site.
- Place ads that look like vacancies, buttons or navigation, or that sit within reach of apply/contact controls.
- Add a second copy of the script (e.g. in a page component or via a tag manager).
