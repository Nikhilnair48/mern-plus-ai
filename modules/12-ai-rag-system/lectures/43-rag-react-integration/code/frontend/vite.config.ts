import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The browser sends a same-origin request to Vite; Vite forwards it to Express.
const proxy = { '/api': 'http://127.0.0.1:3000' };
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
});
