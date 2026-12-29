// İki dil: Türkçe kökte, İngilizce /en/ altında. Sayfa adresleri her dilde kendi kelimeleriyle.
import type { Dil, Metin } from '../data/urunler';

export const SAYFALAR = {
  ana: { tr: '', en: 'en/' },
  urunler: { tr: 'urunler/', en: 'en/products/' },
  markalar: { tr: 'markalar/', en: 'en/brands/' },
  ozel: { tr: 'ozel-uretim/', en: 'en/private-label/' },
  kurumsal: { tr: 'kurumsal/', en: 'en/about/' },
  iletisim: { tr: 'iletisim/', en: 'en/contact/' },
  kariyer: { tr: 'kariyer/', en: 'en/careers/' },
  kvkk: { tr: 'kvkk/', en: 'en/privacy/' },
  mokap: { tr: 'mokap/', en: 'mokap/' }
} as const;
export type SayfaId = keyof typeof SAYFALAR;

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const yol = (p: string) => BASE + p.replace(/^\//, '');
export const sayfa = (id: SayfaId, dil: Dil) => yol(SAYFALAR[id][dil]);
export const urunYolu = (slug: Metin, dil: Dil) => yol((dil === 'tr' ? 'urunler/' : 'en/products/') + slug[dil] + '/');
export const markaYolu = (id: string, dil: Dil) => yol((dil === 'tr' ? 'markalar/' : 'en/brands/') + id + '/');
export const gorsel = (dosya: string) => yol('img/' + dosya);

export const m = (x: Metin, dil: Dil) => x[dil];
export const sec = (dil: Dil) => (tr: string, en: string) => (dil === 'tr' ? tr : en);
