// The flight above the clouds behind the opening. The still picture is the page's own (CSS); the film is fetched only
// after the page is up, never for whoever asked for less motion or less data, and it rests while it is out of sight.
import { onTheme } from './theme'
const v = document.querySelector<HTMLVideoElement>('.sky-bg video')
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
if (v && !calm) {
  const webm = !!v.canPlayType('video/webm; codecs="vp9"')
  const pick = () => `/media/sky-${document.documentElement.dataset.theme === 'dark' ? 'night' : 'day'}${innerWidth < 720 ? '-s' : ''}-v1.${webm ? 'webm' : 'mp4'}`
  let seen = true
  const load = () => { const src = pick(); if (v.dataset.src === src) return; v.dataset.src = src; v.classList.remove('on'); v.src = src; if (seen) v.play().catch(() => {}) }
  v.addEventListener('playing', () => v.classList.add('on'))
  const start = () => {
    load(); onTheme(load)
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) v.play().catch(() => {}); else v.pause() }).observe(v)
  }
  const soon = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300))
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true })
}
