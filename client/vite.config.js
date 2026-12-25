import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Development: the browser calls /api/... and Vite forwards the request to
// the Express server on port 5000, avoiding CORS entirely.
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
});
