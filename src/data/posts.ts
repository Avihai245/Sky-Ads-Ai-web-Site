import { getCollection } from 'astro:content'
export const words = (body = '') => body.replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length
export const minutes = (body = '') => Math.max(3, Math.round(words(body) / 210))
export const posts = async () => (await getCollection('blog')).sort((a, b) => a.data.order - b.data.order)
export const heDate = (d: Date) => new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
