import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  esbuild: { jsx: 'automatic' },
  build: { assetsInlineLimit: 16000, modulePreload: false },
})
