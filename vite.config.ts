import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api/gitlab-calendar': {
        target: 'https://gitlab.com',
        changeOrigin: true,
        rewrite: (path) => {
          const url = new URL(path, 'http://localhost');
          const clean = (url.searchParams.get('username') || '').replace(/[^a-zA-Z0-9._-]/g, '');
          return `/users/${encodeURIComponent(clean)}/calendar.json`;
        },
      },
    },
  },
})
