import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined

          // Separa librerias grandes en chunks propios para reducir el chunk principal.
          if (id.includes('react') || id.includes('react-router-dom')) return 'react-vendor'
          if (id.includes('chart.js') || id.includes('react-chartjs-2')) return 'chart-vendor'
          if (id.includes('react-hook-form') || id.includes('@hookform/resolvers') || id.includes('zod')) return 'form-vendor'
          if (id.includes('zustand')) return 'state-vendor'
          if (id.includes('axios')) return 'http-vendor'
          if (id.includes('lucide-react')) return 'ui-vendor'

          return 'vendor'
        },
      }
    },
    // Eleva el umbral para evitar el warning habitual de chunks en apps con paneles y graficos.
    chunkSizeWarningLimit: 900,
  }
})