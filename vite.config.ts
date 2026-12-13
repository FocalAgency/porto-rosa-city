import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 1500000, chunkSizeWarningLimit: 780, target: 'es2022', modulePreload: false },
})
