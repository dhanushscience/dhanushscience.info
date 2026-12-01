import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { shareSource } from '../../themed';

// Every post's link-preview picture, built from its cover or thumbnail: 1200x630 baseline JPEG under
// 300 KB, so chat apps show the large card whatever was uploaded.
export const getStaticPaths = (async () => {
  const posts = await getCollection('blog', (p) => !p.data.draft);
  return posts.flatMap((p) => {
    const src = shareSource(p.data);
    return src ? [{ params: { slug: p.id }, props: { file: 'public' + decodeURI(src) } }] : [];
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  // nothing is cropped: spare space and see-through corners take the colour at the middle of the left edge
  const { data, info } = await sharp(props.file).rotate().flatten({ background: '#fff' }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const at = Math.floor(info.height / 2) * info.width * info.channels;
  const background = { r: data[at], g: data[at + 1], b: data[at + 2] };
  const card = sharp(props.file).rotate().flatten({ background }).resize(1200, 630, { fit: 'contain', background });
  let jpg = Buffer.alloc(0);
  for (const quality of [85, 70, 55]) {
    jpg = await card.jpeg({ quality }).toBuffer();
    if (jpg.length < 300_000) break;
  }
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
