import { categorySlugs, routes, serviceSlugs } from '@/lib/routes'

/**
 * Site navigation. Kept in code (not the CMS) because every entry must point
 * at a route that exists in the codebase; a CMS-edited menu could link to
 * pages that were never built.
 */
export type NavItem = { label: string; href: string; description?: string }

export const mainNav: NavItem[] = [
  { label: 'Jobs', href: routes.jobs() },
  { label: 'Recruitment Services', href: routes.services() },
  { label: 'Training', href: routes.hospitalityTraining() },
  { label: 'For Job Seekers', href: routes.forJobSeekers() },
  { label: 'Career Resources', href: routes.careerResources() },
  { label: 'About', href: routes.about() },
  { label: 'Contact', href: routes.contact() },
]

export const headerCta: NavItem = { label: 'Hire Through Job Link', href: routes.hireStaff() }

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: 'Job seekers',
    items: [
      { label: 'Find jobs', href: routes.jobs() },
      { label: 'Jobs by location', href: routes.jobLocations() },
      { label: 'Jobs by industry', href: routes.jobIndustries() },
      { label: 'Jobs in Kampala', href: routes.jobLocation('kampala') },
      { label: 'Hospitality jobs', href: routes.jobCategory(categorySlugs.hospitality) },
      { label: 'Hospitality training courses', href: routes.hospitalityTraining() },
      { label: 'Guide for job seekers', href: routes.forJobSeekers() },
      { label: 'Career resources', href: routes.careerResources() },
    ],
  },
  {
    title: 'Employers',
    items: [
      { label: 'Recruitment services', href: routes.services() },
      { label: 'Hospitality recruitment', href: routes.service(serviceSlugs.hospitality) },
      { label: 'Restaurant staff recruitment', href: routes.service(serviceSlugs.restaurant) },
      { label: 'Request staff', href: routes.hireStaff() },
      { label: 'Casual & event staffing', href: routes.casualStaffing() },
      { label: 'Workplace staff training', href: `${routes.hospitalityTraining()}#workplace` },
      { label: 'How we recruit', href: routes.howItWorks() },
    ],
  },
  {
    title: 'Company',
    items: [
      { label: 'About Job Link Uganda', href: routes.about() },
      { label: 'Contact', href: routes.contact() },
      { label: 'Recruitment safety', href: routes.recruitmentSafety() },
      { label: 'Privacy policy', href: routes.privacy() },
      { label: 'Terms of use', href: routes.terms() },
    ],
  },
]
