import { loadEnv, defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  server: {
    proxy: {
      '/explain':
        loadEnv(mode, '.', 'BACKEND_').BACKEND_URL || 'http://127.0.0.1:3000',
    },
  },
}));
