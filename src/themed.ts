import { existsSync } from 'node:fs';

// The path, only if that file is really in public/ (empty field or deleted upload = nothing).
export function uploaded(src: string | null | undefined): string | undefined {
  if (!src?.startsWith('/')) return;
  let file = src;
  try { file = decodeURIComponent(src); } catch { /* a literal % in the name */ }
  if (file.split(/[\\/]/).includes('..')) return; // never reach outside public/
  return existsSync('public' + file) ? src : undefined;
}

// Published: has a page and is listed on the blog, feed and sitemap. Drafts and "Coming soon" posts are not.
export const live = (p: { data: { draft: boolean; comingSoon: boolean } }) => !p.data.draft && !p.data.comingSoon;

// List order on the home and blog pages: published posts (newest first), then "Coming soon" ones (earliest date first).
export const listed = <T extends { data: { draft: boolean; comingSoon: boolean; date: Date } }>(posts: T[]) => [
  ...posts.filter(live).sort((a, b) => +b.data.date - +a.data.date),
  ...posts.filter((p) => !p.data.draft && p.data.comingSoon).sort((a, b) => +a.data.date - +b.data.date),
];

// The picture a post is shared with (cover first, else the thumbnail), if that file exists.
export const shareSource = (d: { cover?: string | null; thumbnail?: { light?: string | null } | null }) =>
  uploaded(d.cover) ?? uploaded(d.thumbnail?.light);

// Link-preview text kept short enough for a tidy card: cut at a word, with an ellipsis.
export const clip = (text: string, max = 110) =>
  text.length <= max ? text : text.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s.,;:!?-]+$/, '') + '…';

// Light/dark image pairs by file name: photo.png + photo-dark.png in public/.
export function darkOf(src: string): string | undefined {
  const dark = src.replace(/(\.\w+)$/, '-dark$1');
  return dark === src ? undefined : uploaded(dark);
}

// Adds the dark twin next to every <img> in a post body that has one.
export const themeImages = (html: string) =>
  html.replace(/<img\b[^>]*?\ssrc="([^"]+)"[^>]*>/g, (tag, src) => {
    const dark = darkOf(src);
    if (!dark) return tag;
    const as = (cls: string, url: string) => tag.replace(`src="${src}"`, () => `src="${url}" class="${cls}" loading="lazy"`);
    return as('only-light', src) + as('only-dark', dark);
  });
