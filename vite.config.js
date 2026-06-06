import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

const rawBaseUrl = process.env.BASE_URL || '/';
const normalizedBaseUrl = rawBaseUrl === '/' ? '/' : `/${rawBaseUrl.replace(/^\/+|\/+$/g, '')}/`;

export default defineConfig({
  base: normalizedBaseUrl,
  plugins: [react()],
  resolve: {
    alias: {
      '@src': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'build',
  },
});
