import type { APIContext } from 'astro'
import { posts } from '../data/posts'
const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export async function GET({ site }: APIContext) {
  const items = (await posts()).map(p => { const u = new URL(`/blog/${p.id}/`, site).href; return `<item><title>${x(p.data.title)}</title><link>${u}</link><guid>${u}</guid><pubDate>${p.data.date.toUTCString()}</pubDate><category>${x(p.data.category)}</category><description>${x(p.data.description)}</description></item>` }).join('')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Sky Ads Ai, מאמרים</title><link>${new URL('/blog/', site).href}</link><atom:link href="${new URL('/rss.xml', site).href}" rel="self" type="application/rss+xml"/><description>פרסום ממומן, קידום אורגני ולידים, בעברית</description><language>he-IL</language>${items}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
