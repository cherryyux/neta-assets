// Arama motorları için site haritası (her iki dil, birbirine bağlı).
import type { APIRoute } from 'astro';
import { URUNLER, MARKALAR } from '../data/urunler';
import { SAYFALAR, urunYolu, markaYolu, yol } from '../lib/i18n';

export const GET: APIRoute = ({ site }) => {
  const tam = (p: string) => (site ? site.toString().replace(/\/$/, '') : '') + p;
  const ciftler: [string, string][] = [
    ...(['ana', 'urunler', 'markalar', 'ozel', 'kurumsal', 'iletisim', 'kariyer', 'kvkk'] as const).map((k) => [yol(SAYFALAR[k].tr), yol(SAYFALAR[k].en)] as [string, string]),
    ...URUNLER.map((u) => [urunYolu(u.slug, 'tr'), urunYolu(u.slug, 'en')] as [string, string]),
    ...MARKALAR.map((m) => [markaYolu(m.id, 'tr'), markaYolu(m.id, 'en')] as [string, string])
  ];
  const url = (loc: string, tr: string, en: string) =>
    `<url><loc>${tam(loc)}</loc><xhtml:link rel="alternate" hreflang="tr" href="${tam(tr)}"/><xhtml:link rel="alternate" hreflang="en" href="${tam(en)}"/></url>`;
  const govde = ciftler.flatMap(([tr, en]) => [url(tr, tr, en), url(en, tr, en)]).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${govde}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
