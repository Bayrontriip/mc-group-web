import { defineConfig } from 'astro/config';

// En GitHub Actions estas variables se completan solas (ver .github/workflows/deploy.yml).
const site = process.env.SITE_URL ?? 'http://localhost:4321';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  compressHTML: true,
  // Fotos en alta resolución: menos esfuerzo de compresión para que compile rápido; la calidad es la misma.
  image: { service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 3 }, webp: { effort: 3 } } } },
  devToolbar: { enabled: false },
});
