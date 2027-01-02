import { defineConfig } from 'vite';

export default defineConfig({
  build: { outDir: 'dist', target: ['es2022', 'safari16'] },
  server: { host: true },
});
