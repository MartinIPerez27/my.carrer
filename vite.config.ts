import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// En GitHub Pages el sitio vive en /<repo>/. Cambiá BASE_PATH si usás otro nombre o un dominio propio.
const base = process.env.BASE_PATH ?? '/my.carrer/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Gambeta', short_name: 'Gambeta', lang: 'es-AR', display: 'standalone', orientation: 'portrait',
        background_color: '#0d1122', theme_color: '#0d1122',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,json,woff2}'] },
    }),
  ],
});
