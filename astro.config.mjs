// Neta Plastik web sitesi. Önizleme GitHub Pages'te /neta-assets/ altında; netaplastik.com'a geçerken
// BASE'i '/' ve SITE'ı 'https://netaplastik.com' yapmak yeterli.
import { defineConfig } from 'astro/config';

const BASE = process.env.SITE_BASE ?? '/neta-assets';
const SITE = process.env.SITE_URL ?? 'https://cherryyux.github.io';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false }
});
