// One place for every fact that repeats across the site.
export const SITE = {
  name: 'Sky Ads Ai',
  app: 'https://app.skyadsai.com',
  mcp: 'https://mcp.skyadsai.com/mcp',
  email: 'office@skyadsai.com',
  description: 'Sky Ads Ai היא מערכת AI ישראלית שמנהלת את השיווק של העסק מקצה לקצה: קמפיינים ב-Facebook, ב-Instagram וב-Google, מודעות, דפי נחיתה, פוסטים, SEO ו-GEO, לידים ודוחות. במצב אוטומטי מלא, או באישור בלחיצה. מתאימה לעסקים בישראל ולנותני שירות בארה״ב ובאירופה.',
  tagline: 'שיווק מקצה לקצה, אוטומטי, עם AI',
}
/** Posts go out by themselves in full automatic mode. Set to false to show SOCIAL_NOTE instead if publishing is switched off in the product. */
export const SOCIAL_LIVE: boolean = true
export const SOCIAL_NOTE = 'ההעלאה האוטומטית של הפוסטים לעמודים נפתחת בהדרגה. עד שהיא נפתחת אצלכם, הפוסטים מחכים מוכנים ביומן.'
/** The one Google Tag Manager container of all Sky products (GTM-XXXXXXX). Empty: nothing is measured, no question is asked, and the privacy page says so. */
export const GTM_ID: string = import.meta.env.PUBLIC_GTM_ID ?? 'GTM-5FKQ6BKG'
export const SIGNUP = `${SITE.app}/signup`
export const SIGNUP_AGENCY = `${SITE.app}/signup?kind=agency`
export const SIGNUP_BUSINESS = `${SITE.app}/signup?kind=business`
export const LOGIN = `${SITE.app}/login`
export const APP_PRIVACY = `${SITE.app}/privacy`

/** Google Ads campaigns are aimed at Israel only in today's product (google-ads/build.ts). Set to true once other countries work there. */
export const GOOGLE_ABROAD: boolean = false

/** Who it is for: the header's second menu, the footer and the home page. */
export const WHO = [
  { label: 'לבעלי עסקים', href: '/business/', icon: 'user', text: 'ניהול שיווק מלא, בלי צוות שיווק.' },
  { label: 'לסוכנויות פרסום', href: '/agencies/', icon: 'agency', text: 'ניהול כל הלקוחות, האישורים והדוחות.' },
  { label: 'לחברות', href: '/companies/', icon: 'building', text: 'הוספת שירותי שיווק להיצע הקיים.' },
  { label: 'לנותני שירות בארה״ב ובאירופה', href: '/services/', icon: 'globe', text: 'פרסום ותוכן בשפה ובאזור של הלקוחות.' },
] as const
export const NAV = [
  { label: 'איך זה עובד', href: '/how-it-works/' },
  { label: 'MCP', href: '/mcp/' },
  { label: 'מחירים', href: '/pricing/' },
  { label: 'מאמרים', href: '/blog/' },
]
export type QA = { q: string; a: string }
