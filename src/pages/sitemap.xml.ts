import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { listed, live } from '../themed';

export async function GET({ site }: APIContext) {
  const posts = (await getCollection('blog', live)).sort((a, b) => +b.data.date - +a.data.date);
  const cards = listed(await getCollection('blog')).length; // the blog pages also hold "Coming soon" cards
  const projects = await getCollection('projects', (p) => !p.data.draft);
  const url = (path: string, d?: Date) =>
    `<url><loc>${new URL(path, site)}</loc>${d ? `<lastmod>${d.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`;
  const body = [
    url('/', posts[0]?.data.date),
    url('/blog/', posts[0]?.data.date),
    url('/achievements/'),
    url('/projects/'),
    ...projects.map((p) => url(`/projects/${p.id}/`)),
    ...Array.from({ length: Math.max(0, Math.ceil(cards / 9) - 1) }, (_, i) => url(`/blog/${i + 2}/`, posts[0]?.data.date)), // page size 9 = [...page].astro
    ...posts.map((p) => url(`/blog/${p.id}/`, p.data.date)),
  ].join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
