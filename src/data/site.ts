// One place for every fact that repeats across the site.
export const SITE = {
  name: 'Sky Ads Ai',
  app: 'https://app.skyadsai.com',
  mcp: 'https://mcp.skyadsai.com/mcp',
  email: 'office@sabatiers.com',
  description: 'Sky Ads Ai היא מערכת ישראלית לניהול פרסום עם AI: קמפיינים ב-Meta וב-Google, מודעות, דפי נחיתה, לידים, קידום אורגני ודוחות, עם אישור לפני כל עלייה לאוויר.',
  tagline: 'מערכת לניהול פרסום עם AI',
}
export const SIGNUP = `${SITE.app}/signup`
export const SIGNUP_AGENCY = `${SITE.app}/signup?kind=agency`
export const SIGNUP_BUSINESS = `${SITE.app}/signup?kind=business`
export const LOGIN = `${SITE.app}/login`
export const APP_PRIVACY = `${SITE.app}/privacy`

export const NAV = [
  { label: 'יכולות', href: '/features/' },
  { label: 'לסוכנויות', href: '/agencies/' },
  { label: 'לעסקים', href: '/business/' },
  { label: 'איך זה עובד', href: '/how-it-works/' },
  { label: 'מחירים', href: '/pricing/' },
  { label: 'מאמרים', href: '/blog/' },
]
export type QA = { q: string; a: string }
