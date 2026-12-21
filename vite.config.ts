import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite'

export default defineConfig({
  plugins: [
    react(),
    ...(process.env.SENTRY_AUTH_TOKEN ? [sentryVitePlugin({
      org: 'devsnapz',
      project: 'devsnapz-web',
      authToken: process.env.SENTRY_AUTH_TOKEN,
      sourcemaps: { delete: true },
    })] : []),
  ],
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
