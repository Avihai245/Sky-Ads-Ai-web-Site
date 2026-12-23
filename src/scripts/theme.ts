// Which ground a drawing stands on, and a call when the visitor switches it
export const isDark = (e: Element) => document.documentElement.dataset.theme === 'dark' || !!e.closest('.dusk')
export const onTheme = (f: () => void) => { new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }) }
