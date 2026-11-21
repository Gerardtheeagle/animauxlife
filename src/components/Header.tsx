import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Crown, Menu, X } from 'lucide-react'
import { Logo } from './ui/Logo'

export const NAV_LINKS = [
  { path: '/', label: 'Accueil' },
  { path: '/especes', label: 'Espèces' },
  { path: '/conservation', label: 'Conservation' },
  { path: '/premium', label: 'Premium' },
  { path: '/contact', label: 'Contact' },
] as const

export function Header() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  const go = (path: string) => {
    setOpen(false)
    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      <motion.div
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto max-w-6xl rounded-3xl border transition-all duration-500 ${
          scrolled
            ? 'border-white/15 bg-mineral-950/70 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl'
            : 'border-white/10 bg-white/[0.04] backdrop-blur-xl'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-2.5 sm:px-6">
          <button type="button" onClick={() => go('/')} aria-label="AnimauxLife — retour à l'accueil">
            <Logo size={34} />
          </button>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                onMouseEnter={() => setHovered(link.path)}
                onMouseLeave={() => setHovered(null)}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-stone-300 transition-colors hover:text-white"
              >
                {({ isActive }) => {
                  const highlighted = hovered ? hovered === link.path : isActive
                  return (
                    <>
                      {highlighted && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full bg-white/10"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {link.path === '/premium' && <Crown size={14} className="text-gold-400" />}
                        {link.label}
                      </span>
                    </>
                  )
                }}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="overflow-hidden md:hidden"
              aria-label="Navigation mobile"
            >
              <ul className="flex flex-col gap-1 px-3 pb-4">
                {NAV_LINKS.map((link, i) => (
                  <motion.li
                    key={link.path}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                  >
                    <button
                      type="button"
                      onClick={() => go(link.path)}
                      className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-base font-medium text-stone-200 hover:bg-white/10"
                    >
                      {link.path === '/premium' && <Crown size={16} className="text-gold-400" />}
                      {link.label}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  )
}
