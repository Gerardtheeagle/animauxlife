import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Crown, FileDown, Users, Zap } from 'lucide-react'
import { Reveal } from '../ui/Reveal'

const PERKS = [
  { icon: FileDown, text: '75 fiches PDF expertes téléchargeables' },
  { icon: Users, text: 'Données de terrain & cartes de répartition' },
  { icon: Zap, text: 'Accès anticipé aux nouveaux contenus' },
  { icon: Crown, text: 'Contribuez à la conservation sur le terrain' },
]

// Particules flottantes de fond
function FloatingDots() {
  const dots = Array.from({ length: 18 }, (_, i) => ({
    x: `${10 + (i * 5.5) % 85}%`,
    y: `${15 + (i * 7.3) % 70}%`,
    delay: i * 0.22,
    size: 2 + (i % 3),
  }))

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {dots.map((d, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-gold-400/40"
          style={{ left: d.x, top: d.y, width: d.size, height: d.size }}
          animate={{ y: [0, -14, 0], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 4 + (i % 3), delay: d.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

export function MarketingCTA() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const navigate = useNavigate()

  return (
    <section ref={ref} className="relative overflow-hidden py-32">
      {/* Fond doré dégradé avec parallax */}
      <motion.div
        aria-hidden
        style={{ y: bgY }}
        className="absolute inset-0 -z-0"
      >
        <div className="absolute inset-x-0 top-1/2 h-[500px] -translate-y-1/2 bg-gradient-to-r from-transparent via-gold-500/[0.12] to-transparent blur-3xl" />
        <div className="absolute left-1/4 top-1/4 h-80 w-80 rounded-full bg-gold-400/[0.08] blur-[100px]" />
        <div className="absolute right-1/4 bottom-1/4 h-72 w-72 rounded-full bg-forest-500/[0.08] blur-[80px]" />
      </motion.div>

      <FloatingDots />

      <div className="container-x relative">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] border border-gold-400/25 bg-gradient-to-br from-mineral-900/80 to-mineral-950/90 p-10 shadow-[0_0_80px_rgba(217,184,74,0.12)] backdrop-blur-2xl sm:p-14">

          {/* Badge animé */}
          <Reveal className="text-center">
            <motion.span
              animate={{ boxShadow: ['0 0 0px rgba(217,184,74,0)', '0 0 24px rgba(217,184,74,0.5)', '0 0 0px rgba(217,184,74,0)'] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-5 py-2 text-sm font-semibold text-gold-300"
            >
              <Crown size={15} /> Rejoignez AnimauxLife Premium
            </motion.span>
          </Reveal>

          <Reveal delay={0.1} className="mt-7 text-center">
            <h2 className="section-title">
              Votre passion mérite{' '}
              <span className="text-gradient">mieux qu'un article Wikipedia</span>
            </h2>
            <p className="mt-5 mx-auto max-w-xl text-base leading-relaxed text-stone-400">
              Des fiches rédigées par des biologistes de terrain, des données de population à jour, des cartes de répartition et des PDF de haute qualité — tout ce que les amoureux des animaux cherchent, en un seul endroit.
            </p>
          </Reveal>

          {/* Perks en grille avec animation décalée */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {PERKS.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={text}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-5 py-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-400/15 text-gold-400">
                  <Icon size={16} />
                </span>
                <span className="text-sm text-stone-300">{text}</span>
              </motion.div>
            ))}
          </div>

          {/* Boutons CTA */}
          <Reveal delay={0.4} className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <motion.button
              onClick={() => navigate('/premium')}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-full bg-gradient-to-r from-gold-300 to-gold-500 px-10 py-4 text-sm font-bold text-mineral-950 shadow-gold-lg transition"
            >
              {/* Shimmer interne */}
              <motion.span
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
              />
              <span className="relative flex items-center gap-2">
                <Crown size={16} /> Découvrir les offres
              </span>
            </motion.button>

            <button
              onClick={() => navigate('/especes')}
              className="glass rounded-full px-8 py-4 text-sm font-semibold text-stone-300 transition hover:border-white/25 hover:text-white"
            >
              Explorer les espèces gratuitement
            </button>
          </Reveal>

          {/* Réassurance */}
          <p className="mt-6 text-center text-xs text-stone-600">
            Paiement unique · Aucun abonnement · Accès à vie
          </p>
        </div>
      </div>
    </section>
  )
}
