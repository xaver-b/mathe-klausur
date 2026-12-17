import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import content from './plugins/content';

export default defineConfig({
  base: './',
  plugins: [
    content(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icons/favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Mathe-Klausur',
        short_name: 'Mathe-Klausur',
        description: 'Analysis Q12: Hefteinträge, Karteikarten, Quiz und Probeklausuren.',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#1c2724',
        theme_color: '#1c2724',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Alles vorab speichern, damit die App komplett offline läuft
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 2500,
  },
  server: { port: 5173, strictPort: true },
});
