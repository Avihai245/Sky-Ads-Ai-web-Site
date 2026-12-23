import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/blog' }),
    schema: z.object({
      title: z.string(), seoTitle: z.string(), description: z.string(), order: z.number(),
      date: z.coerce.date(), updated: z.coerce.date(), category: z.string(), keywords: z.array(z.string()),
      icon: z.string(), tint: z.tuple([z.string(), z.string()]), feature: z.string(), related: z.array(z.string()),
      tldr: z.string(),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).min(4),
      sources: z.array(z.object({ title: z.string(), publisher: z.string(), url: z.string().url() })).min(2),
    }),
  }),
}
