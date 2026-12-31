// Measuring visits for our own ads: one Google Tag Manager container for every Sky product (docs/measurement.md in Sky-Ads-AI).
// Nothing is loaded and no cookie is kept before the visitor says yes. No name, email, phone or message is ever sent from here.
// The answer is shared with app.skyadsai.com and analytics.skyadsai.com through one cookie, so it is asked once.
type Layer = Record<string, unknown>
const w = window as unknown as { dataLayer?: unknown[] }
const COOKIE = 'sky-consent', VERSION = 'v1', HALF_YEAR = 15552000
const box = document.getElementById('measure')!, id = box.dataset.gtm!
const shared = /(^|\.)skyadsai\.com$/.test(location.hostname) ? '; domain=.skyadsai.com' : ''
/** The real container only at the real address; a container set for a test works anywhere. */
const live = id !== 'GTM-5FKQ6BKG' || /^(www\.)?skyadsai\.com$/.test(location.hostname)
const answer = () => document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=${VERSION}\\.(yes|no)`))?.[1]
/** The page's address with nothing but what tells which ad brought the visit. */
const address = () => {
  const u = new URL(location.href), keep = [...u.searchParams].filter(([k]) => /^(utm_\w+|gclid|gbraid|wbraid|fbclid)$/.test(k))
  return u.origin + u.pathname + (keep.length ? `?${new URLSearchParams(keep)}` : '')
}
let on = false
/** Told only after a yes; before it, the event is dropped and not kept for later. */
export function tell(event: string, more: Layer = {}) { if (on) w.dataLayer!.push({ event, sky_event_id: crypto.randomUUID(), ...more }) }
function start() {
  if (on) return
  on = true
  w.dataLayer ??= []
  function gtag(..._: unknown[]) { w.dataLayer!.push(arguments) }
  const all = (v: string) => ({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v })
  gtag('consent', 'default', all('denied')); gtag('consent', 'update', all('granted'))
  w.dataLayer.push({ sky_product: 'ads', sky_surface: 'site', sky_language: document.documentElement.lang.slice(0, 2) }, { 'gtm.start': Date.now(), event: 'gtm.js' })
  tell('sky_page', { sky_url: address() })
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${id}`; document.head.append(s)
}
function choose(a: 'yes' | 'no') {
  const before = answer()
  document.cookie = `${COOKIE}=${VERSION}.${a}; path=/; max-age=${HALF_YEAR}; samesite=lax${shared}${location.protocol === 'https:' ? '; secure' : ''}`
  box.hidden = true
  if (a === 'yes') return live ? start() : undefined
  if (before !== 'yes') return
  // a yes taken back: what the tools kept goes too, and the page opens again without them
  for (const c of document.cookie.split('; ').map(c => c.split('=')[0])) if (/^(_ga|_gid|_gcl|_fbp|_fbc)/.test(c)) for (const d of ['', shared]) document.cookie = `${c}=; path=/; max-age=0${d}`
  location.reload()
}
box.querySelectorAll<HTMLButtonElement>('[data-answer]').forEach(b => b.addEventListener('click', () => choose(b.dataset.answer as 'yes' | 'no')))
document.querySelectorAll('[data-measure-open]').forEach(b => b.addEventListener('click', () => { box.hidden = false; box.querySelector('button')!.focus() }))
document.addEventListener('click', e => {
  const href = (e.target as Element).closest?.('a')?.href ?? ''
  if (/\/\/app\.skyadsai\.com\/signup/.test(href)) tell('sky_signup_click', { sky_kind: new URL(href).searchParams.get('kind') ?? 'any' })
  else if (href.startsWith('mailto:')) tell('sky_contact', { sky_kind: 'email' })
}, true)
document.addEventListener('sky:lead', () => tell('sky_lead', { sky_kind: 'form' }))
// without a lead endpoint the form only opens an e-mail, which may never be sent: a contact, not a lead
document.addEventListener('sky:contact', () => tell('sky_contact', { sky_kind: 'form_email' }))
if (live) { if (answer() === 'yes') start(); else if (!answer()) box.hidden = false }
