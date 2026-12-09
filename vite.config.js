import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = {
    '/api': {
      target: env.VITE_BACKEND_URL || 'https://api.emolyrics.ru',
      changeOrigin: true,
    },
    '/yt-search': {
      target: 'https://www.youtube.com',
      changeOrigin: true,
      rewrite: path => path.replace(/^\/yt-search/, ''),
    },
  }

  return {
    plugins: [vue(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
