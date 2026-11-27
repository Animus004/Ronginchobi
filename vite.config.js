import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_SUPABASE_')
  const hasSupabase = env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY

  return {
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (hasSupabase && id.includes('/node_modules/@supabase/')) return 'supabase'
            if (/\/node_modules\/(?:gsap|lenis)\//.test(id)) return 'motion'
          },
        },
      },
    },
  }
})
