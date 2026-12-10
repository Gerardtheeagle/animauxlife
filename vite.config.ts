// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [react()],
//   build: {
//     rollupOptions: {
//       output: {
//         manualChunks(id) {
//           if (id.includes('three') || id.includes('@react-three')) return 'three'
//           if (id.includes('framer-motion')) return 'motion'
//         },
//       },
//     },
//   },
// })

// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('three') || id.includes('@react-three')) return 'three'
          if (id.includes('framer-motion')) return 'motion'
        },
      },
    },
  },
  // 👇 AJOUT DU PROXY POUR CONTOURNER LE CORS EN DÉVELOPPEMENT
  server: {
    proxy: {
      '/api-geniuspay': {
        target: 'https://geniuspay.ci',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api-geniuspay/, ''),
      },
    },
  },
})