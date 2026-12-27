// After Astro builds the Hebrew site, every page is written again in the other languages: the text is swapped by
// src/i18n/<lang>.json (Hebrew sentence -> translation), links move into the language's folder, direction and SEO tags follow.
// A sentence without a translation stays in Hebrew, is listed in .astro/i18n-missing.json, and fails `npm run check`.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse, serialize } from 'parse5'
import { LANGS, inLang } from './langs.mjs'

const HE = /[\u05d0-\u05ea]/, NAME = ' | Sky Ads Ai'
const norm = s => s.replace(/\s+/g, ' ').trim()
const plain = s => norm(s.replace(/<\/?\d+\/?>/g, ''))
const attr = (n, k) => n.attrs?.find(a => a.name === k)
const get = (n, k) => attr(n, k)?.value
const isText = n => n.nodeName === '#text'
const still = n => get(n, 'translate') === 'no'
const textOf = n => (isText(n) ? n.value : (n.childNodes ?? []).map(textOf).join(''))
const hebrewIn = n => (isText(n) ? HE.test(n.value) : !still(n) && (n.childNodes ?? []).some(hebrewIn))
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')

/** The text of an element as one sentence, with <1>…</1> and <2/> in place of the elements inside it. */
function read(el) {
  const nodes = [], kids = [...el.childNodes].filter(n => isText(n) || n.tagName), blank = n => (isText(n) ? !n.value.trim() : still(n) || !textOf(n).trim())
  let a = 0, b = kids.length
  while (a < b && blank(kids[a])) a++
  while (b > a && blank(kids[b - 1])) b--
  const say = n => {
    if (isText(n)) return n.value
    nodes.push(n); const i = nodes.length
    return still(n) || !textOf(n).trim() ? `<${i}/>` : `<${i}>${n.childNodes.map(say).join('')}</${i}>`
  }
  return { before: kids.slice(0, a), after: kids.slice(b), nodes, key: norm(kids.slice(a, b).map(say).join('')) }
}
function write(el, { before, after, nodes }, text) {
  const root = { childNodes: [] }, stack = [root], add = n => { n.parentNode = stack.at(-1); stack.at(-1).childNodes.push(n) }
  for (const t of text.split(/(<\/?\d+\/?>)/)) {
    const m = t.match(/^<(\/?)(\d+)(\/?)>$/)
    if (!m) { if (t) add({ nodeName: '#text', value: t }) } else if (m[1]) stack.pop()
    else { const n = nodes[m[2] - 1]; if (!n) throw new Error(`i18n: no element ${m[2]} in "${text}"`); add(n); if (!m[3]) { n.childNodes = []; stack.push(n) } }
  }
  el.childNodes = [...before, ...root.childNodes, ...after]; el.childNodes.forEach(n => (n.parentNode = el))
}

/** 7,900 and 9.4 as they are written in Brazil: 7.900 and 9,4 (a date or a version with two dots stays) */
const numbers = (s, lang) => (lang.comma ? s.replace(/(?<![\d.,])\d{1,3}(?:,\d{3})+(?![\d,])/g, m => m.replaceAll(',', '.')).replace(/(?<![\d.,])(\d+)\.(\d{1,2})(?!\d|\.\d)/g, '$1,$2') : s)

export function translatePage(html, { lang, find: look, site, path }) {
  const doc = parse(html, { scriptingEnabled: false }), ltr = lang.dir === 'ltr', ids = new Map(), links = []
  // Worked examples and sample screens speak the reader's currency. Amounts set by Israeli law stay in shekels, and so do the English articles, whose examples are in Israel
  const cash = ltr && !path.startsWith('/blog/israel-') && !(lang.code === 'en' && /^\/blog\/./.test(path))
  const coin = s => s.replace(/₪(?=[\d{])/g, () => lang.money).replace(/(\d[\d.,]*) ₪/g, (_, n) => lang.money + n)
  const find = (key, kind) => { const t = numbers(look(key, kind), lang); return cash ? coin(t) : t }
  const page = u => /^\/($|#|[^?#]*\/($|[?#])|rss\.xml$|llms\.txt$)/.test(u) && !u.startsWith('/_astro/')
  const move = u => (page(u) && u !== '/#org' ? `/${lang.code}${u}` : u.startsWith('/og/') ? `/og/${lang.code}${u.slice(3)}` : u)
  const full = u => (u.startsWith(site) ? site + move(u.slice(site.length) || '/') : u)
  const value = (v, kind) => {
    if (/^[[{]/.test(v)) try { return JSON.stringify(walk(JSON.parse(v))) } catch {}
    return find(norm(v), kind)
  }
  const walk = v => (typeof v === 'string' ? (HE.test(v) ? find(norm(v), 'data') : v) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v)
  const ld = v => {
    if (typeof v === 'string') return HE.test(v) ? find(norm(v), 'data') : full(v)
    if (Array.isArray(v)) return v.map(ld)
    if (!v || typeof v !== 'object') return v
    return Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'wordCount').map(([k, x]) => [k, k === 'inLanguage' ? lang.tag : k === 'alternateName' ? x : ld(x)]))
  }
  const attrs = (n, demo) => {
    if (!n.attrs || attr(n, 'data-lang')) return
    for (const a of n.attrs) {
      if (a.name === 'id' && HE.test(a.value)) ids.set(a.value, n)
      else if (a.name === 'href' || a.name === 'src') {
        if (n.tagName === 'link' && get(n, 'hreflang')) continue
        if (a.value.startsWith('mailto:')) a.value = a.value.replace(/(subject=)([^&]+)/, (_, k, v) => { const t = decodeURIComponent(v); return k + encodeURIComponent(HE.test(t) ? find(t, 'data') : t) })
        else if (a.value.startsWith('#')) links.push(a)
        else { a.value = a.value.startsWith('/') ? move(a.value) : get(n, 'rel') === 'canonical' ? full(a.value) : a.value; links.push(a) }
      } else if (a.name === 'content' && /^https?:/.test(a.value)) a.value = full(a.value)
      else if (HE.test(a.value)) a.value = value(a.value, get(n, 'name') === 'description' ? 'meta description' : a.name === 'content' ? 'title' : a.name)
      if (ltr && a.name === 'dir' && a.value === 'rtl') a.value = 'ltr'
      if (ltr && a.name === 'style') a.value = a.value.replace('text-align:right', 'text-align:left')
      if (demo && /^(aria-label|data-)/.test(a.name)) a.value = coin(a.value)
    }
  }
  const visit = (n, demo, inside) => {
    if (isText(n)) { if (lang.comma && !/^(code|pre|script|style)$/.test(n.parentNode.tagName)) n.value = numbers(n.value, lang); if (demo) n.value = coin(n.value); return }
    if (n.tagName === 'script') { if (get(n, 'type') === 'application/ld+json') n.childNodes[0].value = JSON.stringify(ld(JSON.parse(n.childNodes[0].value))).replace(/</g, '\\u003c'); return }
    if (n.tagName === 'style' || !n.childNodes || still(n)) return
    if (attr(n, 'data-only') && !get(n, 'data-only').split(' ').includes(lang.code)) { n.parentNode.childNodes = n.parentNode.childNodes.filter(x => x !== n); return }
    demo ||= ltr && /(^| )(scr|con|proof)( |$)/.test(get(n, 'class') ?? '')
    attrs(n, demo)
    const own = [...n.childNodes].some(c => isText(c) && /\p{L}/u.test(c.value))
    if (!inside && own && hebrewIn(n)) { inside = true; const r = read(n); if (HE.test(r.key)) { const t = find(r.key, n.tagName); if (t !== r.key) write(n, r, t) } }
    ;[...n.childNodes].forEach(c => visit(c, demo, inside))
  }
  visit(doc.childNodes.find(n => n.tagName === 'html'), cash)
  // an anchor is named after its heading
  const names = new Map(), used = new Set()
  for (const [old, n] of ids) { let s = slug(textOf(n)) || 'part', k = s; for (let i = 2; used.has(k); i++) k = `${s}-${i}`; used.add(k); names.set(old, k); attr(n, 'id').value = k }
  for (const a of links) { const i = a.value.indexOf('#'); if (i < 0) continue; const k = names.get(decodeURIComponent(a.value.slice(i + 1))); if (k && (i === 0 || a.value.slice(0, i) === `/${lang.code}${path}`)) a.value = a.value.slice(0, i + 1) + k }
  const all = (n, f) => { f(n); (n.childNodes ?? []).forEach(c => all(c, f)) }
  all(doc, n => {
    if (n.tagName === 'html') { attr(n, 'lang').value = lang.tag; attr(n, 'dir').value = lang.dir }
    if (get(n, 'property') === 'og:locale') attr(n, 'content').value = lang.og
    if (get(n, 'rel') === 'preload' && get(n, 'as') === 'font') { const own = get(n, `data-${lang.code === 'ar' ? 'ar' : 'latin'}`); if (own) attr(n, 'href').value = own; else n.attrs = n.attrs.filter(a => a.name !== 'rel') }
    if (attr(n, 'data-lang')) { n.attrs = n.attrs.filter(a => a.name !== 'aria-current'); if (get(n, 'data-lang') === lang.code) n.attrs.push({ name: 'aria-current', value: 'true' }) }
    if (attr(n, 'data-code')) n.childNodes = [{ nodeName: '#text', value: lang.code.toUpperCase(), parentNode: n }]
  })
  return serialize(doc)
}

export const dictionary = code => { const f = new URL(`./${code}.json`, import.meta.url); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {} }

export default function i18n() {
  let site
  return { name: 'i18n', hooks: {
    'astro:config:done': ({ config }) => { site = String(config.site).replace(/\/$/, '') },
    'astro:build:done': ({ dir, logger }) => {
      const D = fileURLToPath(dir), codes = new Set(LANGS.map(l => l.code)), missing = {}
      const files = readdirSync(D, { recursive: true }).filter(f => f.endsWith('.html') && !codes.has(f.split('/')[0])).sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)))
      const paths = files.filter(f => f.endsWith('index.html')).map(f => '/' + f.replace(/index\.html$/, ''))
      const put = (f, s) => { mkdirSync(dirname(join(D, f)), { recursive: true }); writeFileSync(join(D, f), s) }
      for (const lang of LANGS.filter(l => l.code !== 'he')) {
        const dict = dictionary(lang.code), flat = new Map(Object.entries(dict).map(([k, v]) => [plain(k), plain(v)])), lost = (missing[lang.code] = {}), seen = new Set()
        const finder = where => (key, kind) => {
          if (dict[key]) return dict[key]
          const bare = plain(key); if (key === bare) { if (flat.has(bare)) return flat.get(bare); const t = flat.get(bare + NAME); if (t) return t.replace(NAME, '') }
          if (kind !== 'data' || !seen.has(bare)) if (!seen.has(key)) (lost[where] ??= []).push([kind, key])
          seen.add(key); seen.add(bare); seen.add(bare.replace(NAME, '')); return key
        }
        for (const f of files) { const path = '/' + f.replace(/index\.html$/, ''); put(`${lang.code}/${f}`, translatePage(readFileSync(join(D, f), 'utf8'), { lang, find: finder(path), site, path })) }
        // the feeds: known sentences are swapped one by one
        const lines = finder('/llms.txt'), move = s => s.replaceAll(site + '/', `${site}/${lang.code}/`)
        put(`${lang.code}/llms.txt`, move(readFileSync(join(D, 'llms.txt'), 'utf8')).split('\n').map(l => { const m = l.match(/^- \[(.+)\]\((\S+)\)(?:: (.+))?$/), t = s => (HE.test(s) ? lines(norm(s), 'text') : s); return m ? `- [${t(m[1])}](${m[2]})${m[3] ? `: ${t(m[3])}` : ''}` : HE.test(l) ? l.replace(/^(#+ |> |- )?(.+)$/, (_, p = '', s) => p + t(s)) : l }).join('\n'))
        const feed = finder('/rss.xml'), un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), en = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        put(`${lang.code}/rss.xml`, move(readFileSync(join(D, 'rss.xml'), 'utf8')).replace(/<(title|description|category)>([^<]+)</g, (m, k, s) => (HE.test(s) ? `<${k}>${en(feed(norm(un(s)), 'text'))}<` : m)).replace('<language>he-IL<', `<language>${lang.tag}<`))
      }
      const alt = p => [...LANGS.map(l => [l.code === 'he' ? l.tag : l.code, inLang(p, l.code)]), ['x-default', inLang(p, 'en')]].map(([t, u]) => `<xhtml:link rel="alternate" hreflang="${t}" href="${site}${u}"/>`).join('')
      // an article says when it was last changed, so a crawler knows what to read again
      const when = p => { const d = readFileSync(join(D, p, 'index.html'), 'utf8').match(/article:modified_time" content="(\d{4}-\d\d-\d\d)/)?.[1]; return d ? `<lastmod>${d}</lastmod>` : '' }
      put('sitemap-0.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${LANGS.flatMap(l => paths.map(p => `<url><loc>${site}${inLang(p, l.code)}</loc>${when(p)}${alt(p)}</url>`)).join('')}</urlset>`)
      mkdirSync('.astro', { recursive: true }); writeFileSync('.astro/i18n-missing.json', JSON.stringify(missing, null, 1))
      const n = Object.entries(missing).map(([c, m]) => `${c}: ${Object.values(m).flat().length}`).join(', ')
      logger.info(`${files.length} pages in ${LANGS.length} languages. Missing translations: ${n}`)
    },
  } }
}
