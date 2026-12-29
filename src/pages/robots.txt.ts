import type { APIRoute } from 'astro';
import { yol } from '../lib/i18n';
export const GET: APIRoute = ({ site }) => {
  const tam = (site ? site.toString().replace(/\/$/, '') : '') + yol('sitemap.xml');
  const onizleme = !(site?.toString() ?? '').includes('netaplastik.com');
  return new Response(onizleme ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${tam}\n`, { headers: { 'Content-Type': 'text/plain' } });
};
