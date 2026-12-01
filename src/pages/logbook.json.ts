import { getCollection } from 'astro:content';
import { darkOf, listed, uploaded } from '../themed';

// The home page's four Logbook cards.
export async function GET() {
  const cards = listed(await getCollection('blog')).slice(0, 4).map(({ id, data }) => {
    const { title, description, date, thumbnail: t, cover, coverDark } = data;
    if (data.comingSoon) return { title, description, image: '/img/coming-soon.webp' };
    const light = uploaded(t?.light) ?? uploaded(cover);
    const dark = light && (uploaded(light === t?.light ? t?.dark : coverDark) ?? darkOf(light));
    return { title, description, date: date.toISOString(), url: `/blog/${id}/`, image: light ?? '/img/coming-soon.webp', dark };
  });
  return new Response(JSON.stringify(cards), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
