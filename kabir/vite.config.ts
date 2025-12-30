import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.API_KEY_PRIMARY': JSON.stringify(process.env.API_KEY_PRIMARY || ""),
    'process.env.API_KEY_SECONDARY': JSON.stringify(process.env.API_KEY_SECONDARY || "")
  },
  base: './', 
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  },
  server: {
    host: true 
  }
});