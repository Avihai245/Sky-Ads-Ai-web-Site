import type { APIContext } from 'astro'
import { posts } from '../data/posts'
import { FEATURES, featureHref } from '../data/features'
import { SITE, SOCIAL_LIVE, SOCIAL_NOTE } from '../data/site'
// A plain map of the site for AI tools that look for one. Google says it neither helps nor hurts.
export async function GET({ site }: APIContext) {
  const u = (p: string) => new URL(p, site).href
  const pages: [string, string, string][] = [['שירותים בארה״ב ובאירופה', '/services/', 'שפה, אזור, מטבע ומה זמין מחוץ לישראל'], ['ניהול חשבון Google Guaranteed', '/google-guaranteed/', 'הצוות מנהל חשבונות קיימים של נותני שירות בחו״ל'], ['לחברות', '/companies/', 'להוסיף יכולת שיווק לחברה'], ['לסוכנויות', '/agencies/', 'ניהול כמה לקוחות, אישורים והרשאות'], ['לבעלי עסקים', '/business/', 'קמפיין ראשון, פניות ותקציב'], ['איך זה עובד', '/how-it-works/', 'חמישה שלבים'], ['חיבורים', '/integrations/', 'מה זמין ומה עוד לא'], ['מחירים', '/pricing/', 'מודל התשלום'], ['אבטחה', '/security/', 'הרשאות, הצפנה ומיקום הנתונים'], ['שאלות נפוצות', '/faq/', 'תשובות קצרות'], ['מילון מושגים', '/glossary/', 'מושגים בפרסום']]
  return new Response(`# ${SITE.name}\n\n> ${SITE.description}\n\nשני מצבי עבודה: "אוטומטי מלא", שבו המערכת מנהלת לבד עד תקרה חודשית שנקבעה, ו"אוטומטי עם אישור שלי", שבו הכול מוכן ומחכה ללחיצה. המערכת נבנתה אחרי ניסיון של יותר מ-300 מיליון דולר בהוצאות שיווק. תקציב הפרסום משולם ישירות ל-Meta ול-Google. TikTok, LinkedIn ו-YouTube עדיין לא זמינים.${SOCIAL_LIVE ? '' : ' ' + SOCIAL_NOTE}\n\n## עמודים\n${pages.map(([t, h, d]) => `- [${t}](${u(h)}): ${d}`).join('\n')}\n\n## יכולות\n${FEATURES.map(f => `- [${f.nav}](${u(featureHref(f))}): ${f.description}`).join('\n')}\n\n## מאמרים\n${(await posts()).map(p => `- [${p.data.title}](${u(`/blog/${p.id}/`)}): ${p.data.description}`).join('\n')}\n\n## קשר\n- ${SITE.email}\n- [המערכת](${SITE.app})\n- כתובת החיבור ל-MCP: ${SITE.mcp}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
