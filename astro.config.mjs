import { defineConfig } from 'astro/config';

// Root for Nginx; set SITE_BASE=/coder-resume/ for a GitHub Pages project site.
const base = process.env.SITE_BASE || '/';
if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base)) {
  throw new Error('SITE_BASE must be / or an absolute directory path ending in /');
}

export default defineConfig({
  output: 'static',
  base,
  site: process.env.SITE_URL || undefined,
});
