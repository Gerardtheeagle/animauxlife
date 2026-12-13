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

// // vite.config.ts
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
//   // 👇 AJOUT DU PROXY POUR CONTOURNER LE CORS EN DÉVELOPPEMENT
//   server: {
//     proxy: {
//       '/api-geniuspay': {
//         target: 'https://geniuspay.ci',
//         changeOrigin: true,
//         secure: false,
//         rewrite: (path) => path.replace(/^\/api-geniuspay/, ''),
//       },
//     },
//   },
// })

// vite.config.ts
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Lit les variables de .env.local (y compris celles sans préfixe VITE_)
  const env = loadEnv(mode, '.', '')

  return {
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
    // En local uniquement : joue le rôle de api/payments.js
    // server: {
    //   proxy: {
    //     '/api/payments': {
    //       target: 'https://geniuspay.ci',
    //       changeOrigin: true,
    //       rewrite: (path) => path.replace(/^\/api\/payments/, '/api/v1/merchant/payments'),
    //       headers: {
    //         'X-API-Key': env.VITE_GENIUSPAY_PUBLIC_KEY ?? '',
    //         'X-API-Secret': env.GENIUSPAY_API_SECRET ?? '',
    //       },
    //     },
    //   },
    // },
  }
})