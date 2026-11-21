import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import { Logo } from './ui/Logo'
import { NAV_LINKS } from './Header'

const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export function Footer() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!emailValid(email)) {
      setError('Adresse e-mail invalide.')
      return
    }
    setError('')
    setDone(true)
    setEmail('')
  }

  const go = (path: string) => {
    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative mt-10 overflow-hidden border-t border-white/10 bg-mineral-950/80 backdrop-blur-xl">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-forest-500/15 blur-3xl"
      />
      <div className="container-x relative py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1.4fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-stone-400">
              Découvrir, comprendre et protéger la faune sauvage, une espèce à la fois.
            </p>
          </div>

          <nav aria-label="Liens rapides">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">Liens rapides</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.path}>
                  <button
                    type="button"
                    onClick={() => go(l.path)}
                    className="text-stone-400 transition hover:text-white"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">Newsletter</h3>
            <p className="mt-4 text-sm text-stone-400">Une espèce à découvrir chaque semaine, directement dans votre boîte mail.</p>
            {done ? (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest-500/15 px-4 py-2 text-sm text-forest-300"
              >
                <Check size={16} /> Merci, vous êtes inscrit !
              </motion.p>
            ) : (
              <form onSubmit={submit} noValidate className="mt-4">
                <div className="glass flex items-center rounded-full p-1.5 pl-5 focus-within:border-gold-400/60">
                  <label htmlFor="newsletter" className="sr-only">
                    Adresse e-mail
                  </label>
                  <input
                    id="newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Votre e-mail"
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-stone-500"
                  />
                  <button
                    type="submit"
                    aria-label="S'inscrire à la newsletter"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400 text-mineral-950 transition hover:bg-gold-300"
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
                {error && (
                  <p role="alert" className="mt-2 text-xs text-red-400">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-stone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} AnimauxLife — Tous droits réservés</p>
          <ul className="flex gap-5">
            <li><a href="#mentions" className="hover:text-white">Mentions légales</a></li>
            <li><a href="#confidentialite" className="hover:text-white">Confidentialité</a></li>
            <li><a href="#cgv" className="hover:text-white">CGV</a></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
