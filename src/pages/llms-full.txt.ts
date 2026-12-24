import type { APIContext } from 'astro'
import { posts } from '../data/posts'
import { SITE } from '../data/site'
// Every article in one plain file, for AI tools that read a whole site at once (the short map is /llms.txt).
export async function GET({ site }: APIContext) {
  const u = (p: string) => new URL(p, site).href
  const all = await posts()
  const one = (p: (typeof all)[number]) => {
    const d = p.data, body = (p.body ?? '').replace(/\[(\d+)\]\(#s\d+\)/g, '[$1]').replace(/\]\((\/[^)]*)\)/g, (_, h) => `](${u(h)})`).trim()
    return `# ${d.title}\n\nכתובת: ${u(`/blog/${p.id}/`)}\nעודכן: ${d.updated.toISOString().slice(0, 10)}\nנושא: ${d.category}\n\nבקצרה: ${d.tldr}\n\n${body}\n\n## שאלות ותשובות\n\n${d.faq.map(f => `שאלה: ${f.q}\nתשובה: ${f.a}`).join('\n\n')}\n\n## מקורות\n\n${d.sources.map((s, i) => `${i + 1}. ${s.title}, ${s.publisher}: ${s.url}`).join('\n')}`
  }
  return new Response(`# ${SITE.name}: כל המאמרים\n\n> ${SITE.description}\n\nהמפה הקצרה של האתר: ${u('/llms.txt')}\n\n---\n\n${all.map(one).join('\n\n---\n\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
