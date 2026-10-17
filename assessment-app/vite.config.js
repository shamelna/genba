import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  base: '/assessment/',
  build: {
    outDir: resolve(__dirname, '../dist/assessment'),
    emptyOutDir: true
  }
})
