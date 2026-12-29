# Neta Plastik web sitesi — kaynak

Astro ile yazılmış statik site. Yayındaki önizleme `gh-pages` dalında: https://cherryyux.github.io/neta-assets/

- `npm install` → `npm run dev` (yerel önizleme) → `npm run build` (çıktı `dist/`)
- Ayarlar: `src/data/site.ts` (iletişim bilgileri, form anahtarı, önizleme paneli, varsayılan üst bölüm)
- Ürünler: `src/data/urunler.ts`
- netaplastik.com için: `SITE_BASE=/ SITE_URL=https://netaplastik.com npm run build`
