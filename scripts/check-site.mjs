// Checks the built site (dist/): links, headings, meta, alt, JSON-LD, article length, no em dashes. Exit 1 on a problem.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
const bad = [], D = 'dist', files = readdirSync(D, { recursive: true }).filter(f => f.endsWith('.html'))
const html = new Map(files.map(f => [f, readFileSync(join(D, f), 'utf8')]))
const seen = { title: new Map(), desc: new Map() }
const un = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
for (const [f, h] of html) {
  const say = m => bad.push(`${f}: ${m}`), one = (re) => un(h.match(re)?.[1] ?? '')
  const title = one(/<title>(.*?)<\/title>/), desc = one(/<meta name="description" content="(.*?)"/), is404 = f.startsWith('404')
  if (title.length < 15 || title.length > 70) say(`title ${title.length}: ${title}`)
  if (!is404 && (desc.length < 70 || desc.length > 165)) say(`description ${desc.length}`)
  for (const [k, v] of [['title', title], ['desc', desc]]) { if (seen[k].has(v)) say(`same ${k} as ${seen[k].get(v)}`); seen[k].set(v, f) }
  if ((h.match(/<h1[\s>]/g) ?? []).length !== 1) say('needs exactly one h1')
  const levels = [...h.replace(/<dialog[\s\S]*?<\/dialog>/g, '').matchAll(/<h([1-6])[\s>]/g)].map(m => +m[1])
  levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) say(`heading jumps h${levels[i - 1]} to h${l}`) })
  if (!is404 && !h.includes('rel="canonical"')) say('no canonical')
  if (h.includes('—')) say('em dash')
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt="[^"]+"/.test(m[0]) && !/\sdata-decor\b/.test(m[0])) say(`img without alt`)
  for (const m of h.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]) } catch { say('bad JSON-LD') }
  const og = one(/og:image" content="(.*?)"/); if (og && !existsSync(join(D, new URL(og).pathname))) say(`no og image ${og}`)
  for (const [, raw] of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const u = un(raw); if (/^(https?:|mailto:|data:)/.test(u)) continue
    const [path, hash] = u.split('#'); let t = f
    if (path) { const p = join(D, decodeURI(path.split('?')[0])); t = existsSync(p) && statSync(p).isDirectory() ? join(decodeURI(path), 'index.html').slice(1) : decodeURI(path).slice(1); if (!existsSync(join(D, t))) { say(`broken link ${u}`); continue } }
    if (hash && html.has(t) && !html.get(t).includes(`id="${decodeURIComponent(hash)}"`)) say(`no target for ${u}`)
  }
}
for (const f of readdirSync('src/content/blog')) {
  const body = readFileSync(`src/content/blog/${f}`, 'utf8').split(/^---$/m).slice(2).join('')
  const n = body.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length
  const src = (readFileSync(`src/content/blog/${f}`, 'utf8').match(/^  - \{ title/gm) ?? []).length
  const cited = new Set([...body.matchAll(/\(#s(\d+)\)/g)].map(m => +m[1]))
  console.log(`${String(n).padStart(5)} words  ${src} sources  ${f}`)
  if (n < 900) bad.push(`${f}: only ${n} words`)
  for (let i = 1; i <= src; i++) if (!cited.has(i)) bad.push(`${f}: source ${i} is never cited`)
  for (const c of cited) if (c > src) bad.push(`${f}: cites missing source ${c}`)
}
for (const x of ['robots.txt', 'llms.txt', 'rss.xml', 'sitemap-index.xml']) if (!existsSync(join(D, x))) bad.push(`missing ${x}`)
console.log(`\n${files.length} pages`); if (bad.length) { console.error(bad.join('\n')); process.exit(1) } console.log('All checks passed')
