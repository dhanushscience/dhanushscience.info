import { existsSync } from 'node:fs';

// The path, only if that file is really in public/ (empty field or deleted upload = nothing).
export function uploaded(src: string | null | undefined): string | undefined {
  if (!src?.startsWith('/')) return;
  let file = src;
  try { file = decodeURIComponent(src); } catch { /* a literal % in the name */ }
  return existsSync('public' + file) ? src : undefined;
}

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
