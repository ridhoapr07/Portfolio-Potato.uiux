import { defineConfig } from 'vite';

export default defineConfig({
  // Alamat relatif, supaya hasil build jalan di domain sendiri maupun di subfolder
  base: './',
  build: { chunkSizeWarningLimit: 900 },
});
