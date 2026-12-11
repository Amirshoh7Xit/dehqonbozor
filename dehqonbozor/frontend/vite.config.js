import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Dev: /api and /uploads are proxied to the backend → no CORS issues
// Dev rejimida /api va /uploads backendga yo'naltiriladi
const API = process.env.VITE_PROXY_TARGET || 'http://localhost:5050';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // Vendor libs in separate cacheable chunks / Kutubxonalar alohida keshlanadi
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: API, changeOrigin: true },
      '/uploads': { target: API, changeOrigin: true },
    },
  },
});
