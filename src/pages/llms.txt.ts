import type { APIContext } from 'astro'
import { posts } from '../data/posts'
import { FEATURES } from '../data/features'
import { SITE } from '../data/site'
// A plain map of the site for AI tools that look for one. Google says it neither helps nor hurts.
export async function GET({ site }: APIContext) {
  const u = (p: string) => new URL(p, site).href
  const pages: [string, string, string][] = [['לסוכנויות', '/agencies/', 'ניהול כמה לקוחות, אישורים והרשאות'], ['לבעלי עסקים', '/business/', 'קמפיין ראשון, פניות ותקציב'], ['איך זה עובד', '/how-it-works/', 'חמישה שלבים'], ['חיבורים', '/integrations/', 'מה זמין ומה עוד לא'], ['מחירים', '/pricing/', 'מודל התשלום'], ['אבטחה', '/security/', 'הרשאות, הצפנה ומיקום הנתונים'], ['שאלות נפוצות', '/faq/', 'תשובות קצרות'], ['מילון מושגים', '/glossary/', 'מושגים בפרסום']]
  return new Response(`# ${SITE.name}\n\n> ${SITE.description}\n\nבברירת המחדל קמפיין נוצר מושהה ומופעל אחרי אישור; מצב אוטומטי מלא פועל עד תקרה חודשית מאושרת. תקציב הפרסום משולם ישירות ל-Meta ול-Google. TikTok, LinkedIn, YouTube ופרסום אוטומטי של פוסטים עדיין לא זמינים.\n\n## עמודים\n${pages.map(([t, h, d]) => `- [${t}](${u(h)}): ${d}`).join('\n')}\n\n## יכולות\n${FEATURES.map(f => `- [${f.nav}](${u(`/features/${f.slug}/`)}): ${f.description}`).join('\n')}\n\n## מאמרים\n${(await posts()).map(p => `- [${p.data.title}](${u(`/blog/${p.id}/`)}): ${p.data.description}`).join('\n')}\n\n## קשר\n- ${SITE.email}\n- [המערכת](${SITE.app})\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
