/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

/**
 * Configuration is resolved from (highest precedence first):
 *   real environment variables > .env.local > .env
 *
 * The evaluator supplies API_BASE_URL, VITE_API_BASE_URL and REACT_APP_API_BASE_URL;
 * any of them configures the frontend. HOST and PORT control the dev server.
 */
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const apiBaseUrl = (
    env.VITE_API_BASE_URL ||
    env.API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    'http://127.0.0.1:8000'
  ).replace(/\/+$/, '');

  const server = {
    host: env.HOST || '127.0.0.1',
    port: Number(env.PORT) || 5173,
    strictPort: true,
  };

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    define: {
      __API_BASE_URL__: JSON.stringify(apiBaseUrl),
    },
    server,
    preview: server,
    build: {
      sourcemap: true,
      rollupOptions: {
        output: {
          // Long-lived vendor chunks: app deploys don't invalidate library caches.
          manualChunks: {
            react: ['react', 'react-dom', 'react-router'],
            mantine: ['@mantine/core', '@mantine/hooks', '@mantine/form', '@mantine/notifications'],
          },
        },
      },
    },
    test: {
      include: ['src/**/*.test.{ts,tsx}'],
      environment: 'node',
    },
  };
});
