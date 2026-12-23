import type { APIContext } from 'astro'
// Search and AI crawlers are all welcome: the site exists to be found and quoted.
const AI = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot']
export const GET = ({ site }: APIContext) => new Response(`User-agent: *\nAllow: /\n\n${AI.map(a => `User-agent: ${a}`).join('\n')}\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
