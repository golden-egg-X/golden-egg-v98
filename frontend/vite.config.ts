import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react({ jsxImportSource: '@fx' })],
  // Emojilar o'rniga SVG ikonkalar chizadigan JSX runtime (src/fx).
  resolve: { alias: { '@fx': fileURLToPath(new URL('./src/fx', import.meta.url)) } },
  // Local development: run `wrangler dev` (port 8787) next to `npm run dev`.
  server: { proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: true } } },
})
