// // import React from 'react'
// // import ReactDOM from 'react-dom/client'
// // import { BrowserRouter } from 'react-router-dom'
// // import { GeniusPayProvider } from 'geniuspay-react'
// // import App from './App'
// // import './index.css'

// // // Proxy GeniusPay en développement (contourne le CORS)
// // if (import.meta.env.DEV) {
// //   const originalFetch = window.fetch
// //   window.fetch = async (input, init) => {
// //     const urlString =
// //       typeof input === 'string'
// //         ? input
// //         : input instanceof Request
// //           ? input.url
// //           : ''

// //     if (urlString.includes('geniuspay.ci')) {
// //       const url = new URL(urlString)
// //       let pathname = url.pathname.replace('/payments/payments', '/payments')
// //       const newUrl = `/api-geniuspay${pathname}${url.search}`
// //       input = typeof input === 'string' ? newUrl : new Request(newUrl, { method: (input as Request).method, headers: (input as Request).headers, body: (input as Request).body })
// //     }
// //     return originalFetch(input, init)
// //   }
// // }

// // ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
// //   <React.StrictMode>
// //     <BrowserRouter>
// //       <GeniusPayProvider
// //         config={{
// //           apiKey:  import.meta.env.VITE_GENIUSPAY_PUBLIC_KEY,
// //           sandbox: import.meta.env.DEV, // true en dev, false en production
// //         }}
// //       >
// //         <App />
// //       </GeniusPayProvider>
// //     </BrowserRouter>
// //   </React.StrictMode>,
// // )
// import React from 'react'
// import ReactDOM from 'react-dom/client'
// import { BrowserRouter } from 'react-router-dom'
// import { GeniusPayProvider } from 'geniuspay-react'
// import App from './App'
// import './index.css'

// // Proxy GeniusPay (actif en dev ET en prod pour contourner le CORS)
// const originalFetch = window.fetch
// window.fetch = async (input, init) => {
//   const urlString =
//     typeof input === 'string'
//       ? input
//       : input instanceof Request
//         ? input.url
//         : ''

//   if (urlString.includes('geniuspay.ci')) {
//     const url = new URL(urlString)
//     // On nettoie le double /payments
//     let pathname = url.pathname.replace('/payments/payments', '/payments')
    
//     // On transforme l'URL absolue en URL relative pour passer par notre proxy
//     const newUrl = `/api-geniuspay${pathname}${url.search}`
    
//     input = typeof input === 'string' 
//       ? newUrl 
//       : new Request(newUrl, { 
//           method: (input as Request).method, 
//           headers: (input as Request).headers, 
//           body: (input as Request).body 
//         })
//   }
//   return originalFetch(input, init)
// }

// ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
//   <React.StrictMode>
//     <BrowserRouter>
//       <GeniusPayProvider
//         config={{
//           apiKey: import.meta.env.VITE_GENIUSPAY_PUBLIC_KEY,
//           sandbox: import.meta.env.DEV, // Vrai en local, faux sur Vercel
//         }}
//       >
//         <App />
//       </GeniusPayProvider>
//     </BrowserRouter>
//   </React.StrictMode>,
// )

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GeniusPayProvider } from 'geniuspay-react'
import App from './App'
import './index.css'

// Patch fetch : redirige les appels GeniusPay vers le proxy Vercel
const originalFetch = window.fetch
window.fetch = async (input, init) => {
  const urlString = typeof input === 'string' ? input : (input instanceof Request ? input.url : '')

  if (urlString.includes('geniuspay.ci')) {
    const url = new URL(urlString)
    // Nettoie le double /payments
    let pathname = url.pathname.replace('/payments/payments', '/payments')
    // Transforme l'URL absolue en URL relative
    const newUrl = `/api-geniuspay${pathname}${url.search}`

    input = typeof input === 'string'
      ? newUrl
      : new Request(newUrl, {
          method: (input as Request).method,
          headers: (input as Request).headers,
          body: (input as Request).body,
        })
  }
  return originalFetch(input, init)
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <GeniusPayProvider
        config={{
          apiKey: import.meta.env.VITE_GENIUSPAY_PUBLIC_KEY,
          sandbox: false, // Force le mode production
          // ❌ Ne pas ajouter de baseUrl
        }}
      >
        <App />
      </GeniusPayProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
