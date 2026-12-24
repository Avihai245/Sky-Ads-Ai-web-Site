// Tells Bing and the other IndexNow search engines which pages are new or changed, right after a build (amplify.yml).
// It compares the text of every built page with the list the live site published last time (/pages.json) and sends only the difference.
// The key is public by design: it is the file public/<key>.txt, which proves the sender owns the site. Never fails the build.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const KEY = 'c1d9d85d530762b158d1ffdf8a98651a', D = 'dist', site = (process.env.SITE_URL || 'https://skyadsai.com').replace(/\/$/, '')
const text = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
const now = Object.fromEntries(readdirSync(D, { recursive: true }).filter(f => f.endsWith('index.html')).map(f => ['/' + f.replace(/index\.html$/, ''), createHash('sha1').update(text(readFileSync(`${D}/${f}`, 'utf8'))).digest('hex').slice(0, 12)]))
if (!process.argv.includes('--send')) { console.log(`indexnow: ${Object.keys(now).length} pages, nothing sent (only the main branch sends)`); process.exit(0) }
try {
  // the first build after the key was added: the key file is not live yet, so everything waits for the next build
  const live = await fetch(`${site}/${KEY}.txt`, { signal: AbortSignal.timeout(8000) }).then(r => (r.ok ? r.text() : '')).catch(() => '')
  if (live.trim() !== KEY) { console.log('indexnow: the key file is not live yet, the next build will send'); process.exit(0) }
  const was = await fetch(`${site}/pages.json`, { signal: AbortSignal.timeout(8000) }).then(r => (r.ok ? r.json() : {})).catch(() => ({}))
  const urlList = Object.keys(now).filter(p => was[p] !== now[p]).map(p => site + p)
  let ok = true
  if (!urlList.length) console.log('indexnow: nothing changed')
  else {
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(site).host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList }), signal: AbortSignal.timeout(15000) })
    ok = r.status === 200 || r.status === 202
    console.log(`indexnow: ${urlList.length} pages sent, answer ${r.status}`)
  }
  // the list goes live with this build only when the engines have it, so a failed send is tried again next time
  if (ok) writeFileSync(`${D}/pages.json`, JSON.stringify(now))
} catch (e) { console.log('indexnow: not sent,', String(e).slice(0, 120)) }
