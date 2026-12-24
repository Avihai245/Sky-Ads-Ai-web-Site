// The flight above the clouds behind the opening. The still picture is the page's own (CSS); the film is fetched as soon
// as the page is read, never for whoever asked for less motion or less data, and it rests while it is out of sight.
import { onTheme } from './theme'
const v = document.querySelector<HTMLVideoElement>('.sky-bg video')
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
if (v && !calm) {
  // Safari plays the mp4 everywhere; its support for the lighter webm depends on the device
  const safari = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent)
  const webm = !safari && !!v.canPlayType('video/webm; codecs="vp9"')
  const pick = () => `/media/sky-${document.documentElement.dataset.theme === 'dark' ? 'night' : 'day'}${innerWidth < 720 ? '-s' : ''}-v2.${webm ? 'webm' : 'mp4'}`
  let seen = true
  const load = () => { const src = pick(); if (v.dataset.src === src) return; v.dataset.src = src; v.classList.remove('on'); v.src = src; if (seen) v.play().catch(() => {}) }
  v.addEventListener('playing', () => v.classList.add('on'))
  const start = () => {
    load(); onTheme(load)
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) v.play().catch(() => {}); else v.pause() }).observe(v)
  }
  // right after the page is read (the film is small), and once more on the first touch where a phone refused to start it by itself
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start, { once: true }); else start()
  // no film after three seconds: the still picture drifts instead (wow.css)
  setTimeout(() => { if (!v.classList.contains('on')) v.parentElement!.classList.add('still') }, 3000)
  addEventListener('pointerdown', () => { if (v.paused && seen) v.play().catch(() => {}) }, { once: true, passive: true })
}
