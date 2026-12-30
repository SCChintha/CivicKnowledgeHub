import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'i18n-vendor': ['i18next', 'react-i18next', 'zustand'],
          'icons-vendor': ['lucide-react'],
          'constitution-data': [
            './src/data/articlesData.js',
            './src/data/quizzesData.js',
            './src/data/flashcardsData.js',
            './src/data/amendmentsData.js',
            './src/data/partsSchedulesData.js',
            './src/data/preambleData.js',
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/__tests__/**/*.test.{js,jsx}', 'tests/**/*.test.js'],
    setupFiles: ['./src/__tests__/setup.js'],
  },
});
