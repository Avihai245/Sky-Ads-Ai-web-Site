// One place for every fact that repeats across the site.
export const SITE = {
  name: 'Sky Ads Ai',
  app: 'https://app.skyadsai.com',
  mcp: 'https://mcp.skyadsai.com/mcp',
  email: 'office@sabatiers.com',
  description: 'Sky Ads Ai היא מערכת AI ישראלית שמנהלת את השיווק של העסק מקצה לקצה: קמפיינים ב-Facebook, ב-Instagram וב-Google, מודעות, דפי נחיתה, פוסטים, SEO ו-GEO, לידים ודוחות. במצב אוטומטי מלא, או באישור בלחיצה.',
  tagline: 'שיווק מקצה לקצה, אוטומטי, עם AI',
}
/** Posts go out by themselves in full automatic mode. Set to false to show SOCIAL_NOTE instead if publishing is switched off in the product. */
export const SOCIAL_LIVE: boolean = true
export const SOCIAL_NOTE = 'ההעלאה האוטומטית של הפוסטים לעמודים נפתחת בהדרגה. עד שהיא נפתחת אצלכם, הפוסטים מחכים מוכנים ביומן.'
export const SIGNUP = `${SITE.app}/signup`
export const SIGNUP_AGENCY = `${SITE.app}/signup?kind=agency`
export const SIGNUP_BUSINESS = `${SITE.app}/signup?kind=business`
export const LOGIN = `${SITE.app}/login`
export const APP_PRIVACY = `${SITE.app}/privacy`

export const NAV = [
  { label: 'יכולות', href: '/features/' },
  { label: 'לעסקים', href: '/business/' },
  { label: 'לסוכנויות', href: '/agencies/' },
  { label: 'לחברות', href: '/companies/' },
  { label: 'MCP', href: '/mcp/' },
  { label: 'איך זה עובד', href: '/how-it-works/' },
  { label: 'מחירים', href: '/pricing/' },
  { label: 'מאמרים', href: '/blog/' },
]
export type QA = { q: string; a: string }
