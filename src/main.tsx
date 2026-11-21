// import React from 'react'
// import ReactDOM from 'react-dom/client'
// import { BrowserRouter } from 'react-router-dom'
// import App from './App'
// import './index.css'

// ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
//   <React.StrictMode>
//     <BrowserRouter>
//       <App />
//     </BrowserRouter>
//   </React.StrictMode>,
// )

// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GeniusPayProvider } from 'geniuspay-react'
import App from './App'
import './index.css'

if (import.meta.env.DEV) {
  const originalFetch = window.fetch;
  window.fetch = async (input, init) => {
    let urlString = typeof input === 'string' ? input : (input instanceof Request ? input.url : '');
    
    // On cible à la fois geniuspay.ci et pay.geniuspay.ci
    if (urlString.includes('geniuspay.ci')) {
      const url = new URL(urlString);
      // On reconstruit l'URL en supprimant un éventuel doublon "/payments/payments"
      let pathname = url.pathname;
      if (pathname.includes('/payments/payments')) {
        pathname = pathname.replace('/payments/payments', '/payments');
      }
      
      const newUrl = `/api-geniuspay${pathname}${url.search}`;
      
      if (typeof input === 'string') {
        input = newUrl;
      } else if (input instanceof Request) {
        input = new Request(newUrl, input);
      }
    }
    return originalFetch(input, init);
  };
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <GeniusPayProvider
      config={{
        apiKey: import.meta.env.VITE_GENIUSPAY_PUBLIC_KEY,
        sandbox: true, 
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </GeniusPayProvider>
  </React.StrictMode>,
)