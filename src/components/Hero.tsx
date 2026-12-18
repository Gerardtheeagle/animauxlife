import { motion } from 'framer-motion'
import { ChevronDown, Crown, Compass } from 'lucide-react'
import { MagneticButton } from './ui/MagneticButton'
import { CountUp } from './ui/CountUp'
import { SearchBar } from './SearchBar'
import type { Species } from '../types'

interface HeroProps {
  onSelectSpecies: (species: Species) => void
  onSearch: (query: string) => void
  onExplore: () => void
  onPremium: () => void
}

const STATS = [
  { to: 5000, suffix: '+', label: 'Espèces répertoriées' },
  { to: 190, suffix: '', label: 'Pays couverts' },
  { to: 120, suffix: 'k', label: 'Explorateurs' },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
}

const item = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
}

export function Hero({ onSelectSpecies, onSearch, onExplore, onPremium }: HeroProps) {
  return (
    <section id="accueil" className="relative flex min-h-screen items-center pb-16 pt-32">
      {/* Halos lumineux flottants */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-1/4 h-72 w-72 animate-float rounded-full bg-forest-500/20 blur-3xl" />
        <div className="absolute -right-16 top-1/3 h-80 w-80 animate-float rounded-full bg-aqua/10 blur-3xl [animation-delay:1.5s]" />
        <div className="absolute bottom-10 left-1/3 h-64 w-64 animate-float rounded-full bg-gold-500/10 blur-3xl [animation-delay:3s]" />
      </div>

      <div className="container-x relative">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto flex max-w-4xl flex-col items-center text-center"
        >
          <motion.span variants={item} className="eyebrow">
            <Compass size={14} /> Le portail de la faune sauvage
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-7 font-display text-5xl font-semibold leading-[1.05] text-white sm:text-6xl lg:text-7xl"
          >
            Découvrez la Magie
            <br />
            de la <span className="text-gradient">Faune Sauvage</span>
          </motion.h1>

          <motion.p variants={item} className="mt-6 max-w-2xl text-base leading-relaxed text-stone-300 sm:text-lg">
            Plongez au cœur des savanes, des forêts et des océans. Explorez des fiches détaillées, suivez le statut de
            conservation de chaque espèce et soutenez ceux qui les protègent.
          </motion.p>

          <motion.div variants={item} className="mt-10 w-full">
            <SearchBar onSelect={onSelectSpecies} onSubmit={onSearch} />
          </motion.div>

          <motion.div variants={item} className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
            <MagneticButton variant="primary" onClick={onExplore}>
              <Compass size={18} /> Explorer les espèces
            </MagneticButton>
            <MagneticButton variant="ghost" onClick={onPremium}>
              <Crown size={18} className="text-gold-400" /> Devenir membre Premium
            </MagneticButton>
          </motion.div>

          <motion.dl
            variants={item}
            className="mt-16 grid w-full max-w-2xl grid-cols-3 gap-4 border-t border-white/10 pt-8"
          >
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <CountUp
                    to={s.to}
                    suffix={s.suffix}
                    className="font-display text-3xl font-semibold text-gold-300 sm:text-4xl"
                  />
                  <span className="mt-1 block text-xs uppercase tracking-wider text-stone-400">{s.label}</span>
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={onExplore}
        aria-label="Défiler vers les espèces"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-stone-400 sm:block"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown size={28} />
      </motion.button>
    </section>
  )
}
