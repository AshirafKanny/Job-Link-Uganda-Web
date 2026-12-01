# Job Link Uganda: SEO page inventory

Last updated: 2026-12-01. Matches the code at the commit that added this file. Indexing rules live in
`src/lib/seo/indexation.ts`; the sitemap (`src/app/sitemap.ts`) applies the same rules, so it never lists
a noindex page.

Legend: **Index** = indexable (subject to `SITE_INDEXABLE=true` in production). **Sitemap** = listed in
`/sitemap.xml`. "Guide" = editorial content in `src/content/job-hubs/`.

## Core and trust pages

| URL | Type | Primary keyword | Index | Sitemap |
|---|---|---|---|---|
| `/` | Home | Job Link Uganda, jobs and recruitment in Uganda | Yes | Yes |
| `/jobs` | Jobs hub | jobs in Uganda | Yes (filtered/paged variants noindex) | Yes |
| `/jobs/locations` | Location hub (new) | jobs by location | Yes | Yes |
| `/jobs/industries` | Industry hub (new) | jobs by industry | Yes | Yes |
| `/jobs/[job-slug]` | Vacancy | the job title + place | Open only; closed = noindex, retired after 90 days | Open only |
| `/for-job-seekers`, `/how-it-works`, `/recruitment-safety` | Guides/trust | job seekers guide, how we recruit, recruitment scams | Yes | Yes |
| `/recruitment-services` + 4 service pages + `/recruitment-services/casual-and-event-staffing` | Employer | recruitment agency Kampala; hospitality/restaurant/hotel/general recruitment; event staffing | Yes | Yes |
| `/hire-staff` | Employer form | hire staff in Kampala | Yes | Yes |
| `/hospitality-training` | Service | hospitality training Kampala | Yes | Yes |
| `/hospitality-training/book` | Form | – | No | No |
| `/about`, `/contact`, `/privacy-policy`, `/terms` | Trust | – | Yes | Yes |
| `/career-resources`, 7 article categories, 36 articles | Content | see keyword strategy | Yes (categories with ≥1 article) | Yes |

## Location pages (`/jobs/location/[slug]`)

All share one layout (vacancies, then guide, employer box, FAQs, related links). The text of each guide is
written individually: maximum overlap between any two guides is 1.0% (6-word sequences, measured
2026-12-01). Each is indexable because it carries a guide, whether or not vacancies are open.

| Location | URL | Primary keyword | Content focus | Index | Sitemap | Tested |
|---|---|---|---|---|---|---|
| Kampala | `/jobs/location/kampala` | jobs in Kampala | Five divisions and their employers; what Kampala employers ask for | Yes | Yes | Local build, 3 viewports |
| Ntinda (new) | `/jobs/location/ntinda` | jobs in Ntinda | Retail/service trading centre; supermarket, reception, café roles | Yes | Yes | Local build, 3 viewports |
| Kololo | `/jobs/location/kololo` | jobs in Kololo | Upmarket hospitality, embassies/offices, household work | Yes | Yes | Local build |
| Bugolobi | `/jobs/location/bugolobi` | jobs in Bugolobi | Residential service work + nearby Industrial Area | Yes | Yes | Local build |
| Wandegeya | `/jobs/location/wandegeya` | jobs in Wandegeya | Students/graduates near Makerere; first jobs; scams aimed at students | Yes | Yes | Local build |
| Kansanga | `/jobs/location/kansanga` | jobs in Kansanga | Ggaba Road restaurants/bakeries; our past vacancies there | Yes | Yes | Local build, 3 viewports |
| Kabalagala | `/jobs/location/kabalagala` | jobs in Kabalagala | Night-time hospitality; questions to ask before accepting | Yes | Yes | Local build |
| Entebbe (new) | `/jobs/location/entebbe` | jobs in Entebbe | Hotels/tourism, airport-area work (airport jobs not recruited by us), commuting | Yes | Yes | Local build, 3 viewports |
| Mukono (new) | `/jobs/location/mukono` | jobs in Mukono | Town, UCU, Namanve industrial park, district jobs via official channels | Yes | Yes | Local build |
| Mbarara | `/jobs/location/mbarara` | jobs in Mbarara | Western regional city; remote recruitment; relocating | Yes | Yes | Local build |

Other CMS locations (Kazo, Muyenga, Gayaza, Makindye, Lugogo, Entebbe Road) have **no guide**: their pages
are indexable and in the sitemap only while they have open vacancies, and are listed on `/jobs/locations`
only then.

## Industry pages (`/jobs/category/[slug]`)

| Industry | URL | Primary keyword | Content focus | Index | Sitemap | Tested |
|---|---|---|---|---|---|---|
| Hospitality | `/jobs/category/hospitality` | hospitality jobs in Uganda | Career ladder from entry level to management; what all employers check | Yes | Yes | Local build, 3 viewports |
| Hotel | `/jobs/category/hotel` | hotel jobs in Uganda | Departments and roles; staged hotel interviews | Yes | Yes | Local build |
| Restaurant | `/jobs/category/restaurant` | restaurant jobs in Kampala | Floor-to-office roles; first restaurant job steps; hygiene | Yes | Yes | Local build |
| Kitchen | `/jobs/category/kitchen` | chef jobs in Uganda | Local vs continental vs pastry; kitchen CV; cooking tests | Yes | Yes | Local build |
| Bar and café | `/jobs/category/bar-and-cafe` | barista jobs in Kampala | Barista duties from real vacancies; practical test prep; bar work | Yes | Yes | Local build, 3 viewports |
| Sales | `/jobs/category/sales` | sales jobs in Uganda | Roles; pay-structure questions; commission/stock-purchase scams | Yes | Yes | Local build |
| Office and administration | `/jobs/category/office-and-administration` | receptionist jobs in Kampala | Roles; computer skills; the application as a work sample | Yes | Yes | Local build |
| Cleaning and facilities | `/jobs/category/cleaning-and-facilities` | cleaning jobs in Kampala | Where cleaners work; safe chemical use; references | Yes | Yes | Local build |
| Retail (new category) | `/jobs/category/retail` | supermarket jobs in Kampala | Attendant/cashier/storekeeper; trust with cash and stock | Yes | Yes | Local build |
| Driving and delivery (new category) | `/jobs/category/driving-and-delivery` | driver jobs in Uganda | Private/company/delivery; permits and checks; vehicle care | Yes | Yes | Local build, 3 viewports |

Categories without a guide (General Work, Real Estate, and the unused duplicate `restaurant-and-hotel`)
are indexable only while they have open vacancies.

## Needs owner review

- **Location facts**: written from general knowledge of each area and kept deliberately general (no
  employers named). Please read each location page and correct anything that does not match your
  experience of the area.
- **"Our past vacancies" statements** on guides are taken from vacancies published on this site
  (Kansanga, Kololo, Kabalagala, Mbarara, Kazo, barista/driver/pastry duties). Keep them true if old
  vacancies are deleted.
- **Duplicate category** `restaurant-and-hotel` (displayed as "hospitality"): delete or rename in the CMS.
- **New CMS records created 2026-12-01**: locations Ntinda, Entebbe, Mukono; categories Retail, Driving and
  Delivery (use them when posting jobs). Bugolobi's missing region was set to Central Region.
