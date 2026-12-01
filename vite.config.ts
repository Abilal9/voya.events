import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { androidAssociation, appleAssociation, loadAppLinks } from './app-links.mjs';

/**
 * Voya B6.2: emits /.well-known/apple-app-site-association and
 * /.well-known/assetlinks.json from app-links.json, and copies the
 * invitation page to 404.html (GitHub Pages has no rewrites; Cloudflare Pages
 * uses public/_redirects instead).
 */
function appLinks(): Plugin {
  return {
    name: 'voya-app-links',
    generateBundle() {
      const config = loadAppLinks();
      this.emitFile({ type: 'asset', fileName: '.well-known/apple-app-site-association', source: `${JSON.stringify(appleAssociation(config), null, 2)}\n` });
      this.emitFile({ type: 'asset', fileName: '.well-known/assetlinks.json', source: `${JSON.stringify(androidAssociation(config), null, 2)}\n` });
    },
    closeBundle() {
      copyFileSync(resolve(__dirname, 'dist/i/index.html'), resolve(__dirname, 'dist/404.html'));
    },
  };
}

// Served from the custom domain root (https://voya.events), so base stays '/'.
export default defineConfig({
  plugins: [react(), appLinks()],
  base: '/',
  server: { port: 5173, strictPort: false },
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, 'index.html'), invite: resolve(__dirname, 'i/index.html') },
    },
  },
});
