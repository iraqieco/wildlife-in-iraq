import { getAllOrganisms } from '../lib/supabase.js';

export async function GET({ site }) {
  const baseUrl = (site?.toString() || 'https://wildlife-in-iraq.vercel.app').replace(/\/+$/, '');
  const organisms = await getAllOrganisms();

  const urls = [
    `<url><loc>${baseUrl}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...organisms.map(
      (item) => `<url><loc>${baseUrl}/species/${item.slug}</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>`
    )
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
}
