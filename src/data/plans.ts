// The plans and their prices, as approved on Dec 29 2026 (the first business plan went from 67 to 37 later that day). The source is the product's own list (Sky-Ads-AI, supabase/functions/_shared/plans.ts):
// a number that changes there changes here too. USD a month, before VAT. null: no number of its own, as much as the credits allow.
export type Autopilot = 'recommend' | 'approve' | 'full'
export type Plan = {
  name: string; price: number; clients: number; credits: number; whiteLabel: boolean
  pictures: number; videos: number; ads: number | null; landing: number | null
  texts: number | null; articles: number | null; links: number | null; sites?: number | null; answers: boolean
  autopilot: Autopilot; insta: number | null; team?: number | null; mcp: 'none' | 'read' | 'act'
}
export const AGENCY_PLANS: Plan[] = [
  { name: 'תוכנית בסיסית', price: 97, clients: 5, credits: 1500, whiteLabel: false, pictures: 10, videos: 1, ads: 10, landing: 2, texts: 20, articles: 0, links: 0, sites: 0, answers: false, autopilot: 'recommend', insta: 0, team: 2, mcp: 'none' },
  { name: 'תוכנית מקצועית', price: 197, clients: 15, credits: 4500, whiteLabel: true, pictures: 20, videos: 3, ads: 30, landing: 5, texts: 20, articles: 4, links: 30, sites: 2, answers: false, autopilot: 'approve', insta: 2, team: 10, mcp: 'read' },
  { name: 'תוכנית צמיחה', price: 497, clients: 50, credits: 15000, whiteLabel: true, pictures: 40, videos: 5, ads: null, landing: null, texts: null, articles: null, links: null, sites: null, answers: true, autopilot: 'full', insta: null, team: null, mcp: 'act' },
]
export const BUSINESS_PLANS: Plan[] = [
  { name: 'תוכנית בסיסית', price: 37, clients: 1, credits: 500, whiteLabel: false, pictures: 10, videos: 0, ads: 5, landing: 1, texts: 10, articles: 0, links: 0, answers: false, autopilot: 'recommend', insta: 0, mcp: 'none' },
  { name: 'תוכנית מקצועית', price: 97, clients: 1, credits: 2100, whiteLabel: false, pictures: 20, videos: 3, ads: 12, landing: 2, texts: 10, articles: 2, links: 10, answers: false, autopilot: 'approve', insta: 0, mcp: 'read' },
  { name: 'תוכנית צמיחה', price: 247, clients: 1, credits: 7200, whiteLabel: false, pictures: 40, videos: 5, ads: null, landing: null, texts: null, articles: null, links: null, answers: true, autopilot: 'full', insta: null, mcp: 'act' },
]
/** The smallest pack of extra credits. */
export const TOPUP_FROM = { price: 27, credits: 1150 }

const NO = 'לא כלול', YES = 'כלול', BY_CREDITS = 'לפי הקרדיטים', NO_LIMIT = 'ללא הגבלה'
export const num = (n: number) => n.toLocaleString('en-US')
const count = (n: number | null) => (n === null ? BY_CREDITS : n === 0 ? NO : num(n))
const people = (n: number | null | undefined) => (n == null ? NO_LIMIT : n === 0 ? NO : num(n))
export const AUTOPILOT: Record<Autopilot, string> = { recommend: 'המלצות בלבד', approve: 'עובד, ואתם מאשרים', full: 'עובד לבד, עד התקרה שקבעתם' }
/** The comparison table: what each plan of a family gives, in the same order as the product's own plans page. */
export const rowsOf = (plans: Plan[], agency: boolean): [string, string[]][] => {
  const row = (label: string, f: (p: Plan) => string): [string, string[]] => [label, plans.map(f)]
  return [
    ...(agency ? [row('מספר לקוחות', p => num(p.clients))] : []),
    row('קרדיטים בכל חודש', p => num(p.credits)),
    row('טייס אוטומטי', p => AUTOPILOT[p.autopilot]),
    row('תמונות בסטודיו', p => count(p.pictures)),
    row('סרטונים בסטודיו', p => count(p.videos)),
    row('מודעות חדשות', p => count(p.ads)),
    row('דפי נחיתה חדשים', p => count(p.landing)),
    row('כותרות ותיאורים לאתר', p => count(p.texts)),
    row('מאמרים ותוכן לאתר', p => count(p.articles)),
    row('קישורים פנימיים באתר', p => count(p.links)),
    ...(agency ? [row('אתרים עם מאמרים וקישורים', p => people(p.sites))] : []),
    row('הופעה בתשובות של AI', p => (p.answers ? YES : NO)),
    row('בדיקות אינסטגרם', p => (p.insta === null ? 'לפי הקרדיטים, כולל מתחרים' : count(p.insta))),
    ...(agency ? [row('אנשי צוות', p => people(p.team)), row('White Label: הדומיין, הלוגו והמייל שלכם', p => (p.whiteLabel ? YES : NO))] : []),
    row('חיבור לכלי AI שלכם', p => ({ none: NO, read: 'צפייה בלבד', act: 'כולל ביצוע פעולות' })[p.mcp]),
  ]
}
