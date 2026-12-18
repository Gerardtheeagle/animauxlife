import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Header } from './components/Header'
import { Footer } from './components/Footer'

const HomePage = lazy(() => import('./pages/HomePage'))
const EspecesPage = lazy(() => import('./pages/EspecesPage'))
const ConservationPage = lazy(() => import('./pages/ConservationPage'))
const PremiumPage = lazy(() => import('./pages/PremiumPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const DownloadPage = lazy(() => import('./pages/DownloadPage'))
const ParticlesBackground = lazy(() => import('./components/three/ParticlesBackground'))

function PageFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 })

  return (
    <div className="relative min-h-screen">
      {/* Fond aurora + particules 3D */}
      <div aria-hidden className="bg-aurora fixed inset-0 z-0">
        {!reduceMotion && (
          <Suspense fallback={null}>
            <ParticlesBackground />
          </Suspense>
        )}
      </div>

      {/* Barre de progression de lecture */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-gold-300 via-gold-500 to-aqua"
      />

      <Header />

      <main className="relative z-10">
        <AnimatePresence mode="wait">
          <Suspense fallback={<PageFallback />}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<HomePage />} />
              <Route path="/especes" element={<EspecesPage />} />
              <Route path="/conservation" element={<ConservationPage />} />
              <Route path="/premium" element={<PremiumPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/telechargement" element={<DownloadPage />} />
              {/* Fallback : redirige vers l'accueil */}
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  )
}
