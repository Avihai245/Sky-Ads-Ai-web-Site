// What moves on every page: things rise once when they are first seen. Only transform and opacity, nothing without
// a script, nothing for whoever asked for less motion, nothing inside
// an article (reading comes first), and nothing that is already on the screen when the page opens.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const items = document.querySelectorAll<HTMLElement>('main :is(.sec-head > *, .duo > *, .panel:not(.steps), .post, .steps li, .caps li, .faq details, .cells > *, .tour, .modes, .strip, [data-rise])')
  const io = new IntersectionObserver(es => {
    let n = 0
    es.filter(e => e.isIntersecting).forEach(e => {
      const el = e.target as HTMLElement; io.unobserve(el)
      el.style.opacity = ''
      el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: Math.min(n++, 6) * 40, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' })
    })
  }, { rootMargin: '0px 0px -7% 0px' })
  const fold = innerHeight, at = [...items].map(el => el.getBoundingClientRect().top)
  items.forEach((el, i) => { if (at[i] > fold && !el.parentElement!.closest('[data-seen]')) { el.style.opacity = '0'; io.observe(el) } })
  addEventListener('beforeprint', () => items.forEach(el => (el.style.opacity = '')))
}

// where a picture slides sideways, the keyboard can slide it too
const slide = document.querySelectorAll<HTMLElement>('.shot-frame, .tour-pic')
const set = () => slide.forEach(f => { if (f.scrollWidth > f.clientWidth + 2) f.tabIndex = 0; else f.removeAttribute('tabindex') })
addEventListener('load', set); addEventListener('resize', set); document.addEventListener('click', () => requestAnimationFrame(set))
