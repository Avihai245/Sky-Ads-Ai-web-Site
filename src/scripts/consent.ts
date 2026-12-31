// The tags of our own ads: asked once for all the Sky sites, and only on the real address (sky-tags.ts)
import { choose, mustAsk, startTags, tagsLive } from './sky-tags'
const box = document.getElementById('consent')!, settings = document.getElementById('consent-open')!
let from: HTMLElement | null = null
startTags('site')
box.hidden = !mustAsk('site')
settings.hidden = !tagsLive('site')
settings.addEventListener('click', () => { from = settings; box.hidden = false; box.querySelector('button')!.focus() })
box.addEventListener('click', e => {
  const b = (e.target as Element).closest<HTMLElement>('[data-choice]')
  if (!b) return
  choose(b.dataset.choice === 'yes'); box.hidden = true; from?.focus(); from = null
})
