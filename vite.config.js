import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project site: https://hjin2kim-coder.github.io/Muse-pickle/
export default defineConfig({
  plugins: [react()],
  base: '/Muse-pickle/',
})
