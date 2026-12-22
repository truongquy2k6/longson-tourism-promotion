import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const apiProxy = { '/api': 'http://localhost:3001' };

// Website nhieu trang (Vite multi-page):
//   /         -> index.html          (trang gioi thieu Long Son)
//   /ban-do/  -> ban-do/index.html   (ban do so MapLibre + PMTiles)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: apiProxy,
  },
  preview: {
    port: 4174,
    proxy: apiProxy,
  },
  build: {
    // MapLibre (~800 KB) chi nam trong trang /ban-do/, tach rieng de cache lau.
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        map: fileURLToPath(new URL('./ban-do/index.html', import.meta.url)),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/maplibre-gl')) return 'maplibre';
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          // Tro ly du lich + du lieu dung chung cho ca 2 trang
          if (/\/src\/(components\/ChatAssistant|chatbot\/|data\/)/.test(id)) return 'chat';
          return undefined;
        },
      },
    },
  },
});
