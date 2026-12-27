import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// the CMS can save empty fields as null or ''
const image = z.string().nullish(); // e.g. /images/blog/my-photo.jpg

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    subtitle: z.string().nullish(), // optional one-line under the title
    date: z.coerce.date(),
    thumbnail: z.object({ light: image, dark: image }).nullish(),
    cover: image,
    coverDark: image,
    audio: z.string().nullish(), // e.g. /audio/my-note.mp3
    comingSoon: z.boolean().default(false), // teaser card on the home and blog pages: no post page yet
    draft: z.boolean().default(false),
  }),
});

const isLink = (u?: string | null) => /^https?:\/\/\S+$/.test(u ?? '');

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    type: z.array(z.enum(['hardware', 'software'])).min(1),
    problem: z.string().nullish(),
    image, // e.g. /img/projects/percept.webp
    links: z.array(z.object({ label: z.string().nullish(), url: z.string().nullish() })).nullish()
      .transform((l) => (l ?? []).filter((x) => x.label && isLink(x.url)) as { label: string; url: string }[]),
    order: z.number().nullish(),
    draft: z.boolean().default(false),
  }),
});

const achievements = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/achievements' }),
  schema: z.object({
    name: z.string(),
    category: z.enum(['hackathons', 'entrepreneurship', 'ideas', 'projects', 'workshops']),
    date: z.coerce.date(),
    dateText: z.string().nullish(), // shown instead of "Dec 2025"
    result: z.string(),
    team: z.string().nullish(),
    certificate: z.string().nullish().transform((u) => (isLink(u) ? u! : undefined)),
  }),
});

export const collections = { blog, projects, achievements };
