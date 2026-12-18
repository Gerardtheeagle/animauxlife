import { lazy, Suspense } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowLeft, Crown, FileDown, Globe, Hourglass, Leaf, Sparkles, Users, Utensils, Weight } from 'lucide-react'
import type { Species } from '../types'
import { SPECIES } from '../data/species'
import { STATUS_META } from '../data/status'
import { MagneticButton } from './ui/MagneticButton'
import { SpeciesImage } from './ui/SpeciesImage'
import { Reveal } from './ui/Reveal'

const SpeciesOrb = lazy(() => import('./three/SpeciesOrb'))

interface SpeciesDetailProps {
  species: Species
  onBack: () => void
  onSelect: (species: Species) => void
  onPremium: () => void
}

export function SpeciesDetail({ species, onBack, onSelect, onPremium }: SpeciesDetailProps) {
  const status = STATUS_META[species.status]
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, 140])
  const scale = useTransform(scrollY, [0, 600], [1, 1.12])

  const related = SPECIES.filter((s) => s.id !== species.id && s.category === species.category)
    .concat(SPECIES.filter((s) => s.id !== species.id && s.category !== species.category))
    .slice(0, 3)

  const stats = [
    { icon: Globe, label: 'Région', value: species.region },
    { icon: Leaf, label: 'Habitat', value: species.habitat },
    { icon: Utensils, label: 'Régime', value: species.diet },
    { icon: Weight, label: 'Poids', value: species.weight },
    { icon: Hourglass, label: 'Espérance de vie', value: species.lifespan },
    { icon: Users, label: 'Population', value: species.population },
  ]

  return (
    <article>
      {/* Bandeau image avec parallaxe */}
      <div className="relative h-[62vh] min-h-[420px] overflow-hidden">
        <motion.div style={{ y, scale }} className="absolute inset-0">
          <SpeciesImage species={species} className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-mineral-950 via-mineral-950/50 to-mineral-950/20" />

        <div className="container-x relative flex h-full flex-col justify-end pb-12">
          <motion.button
            type="button"
            onClick={onBack}
            whileHover={{ x: -4 }}
            className="glass mb-8 inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm text-white"
          >
            <ArrowLeft size={16} /> Retour au catalogue
          </motion.button>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`mb-4 w-fit rounded-full border px-4 py-1.5 text-xs font-semibold backdrop-blur-md ${status.badge}`}
          >
            UICN · {status.label} ({status.code})
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="font-display text-5xl font-semibold text-white sm:text-6xl lg:text-7xl"
          >
            {species.name}
          </motion.h1>
          <p className="mt-2 text-lg italic text-gold-300">{species.scientific}</p>
        </div>
      </div>

      <div className="container-x mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <Reveal>
            <p className="text-xl leading-relaxed text-stone-200">{species.summary}</p>
            <p className="mt-6 leading-relaxed text-stone-400">{species.description}</p>
          </Reveal>

          <Reveal delay={0.1} className="mt-10 grid gap-4 sm:grid-cols-2">
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="glass flex items-start gap-4 rounded-2xl p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400/10 text-gold-400">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-stone-500">{label}</p>
                  <p className="mt-0.5 text-sm font-medium text-white">{value}</p>
                </div>
              </div>
            ))}
          </Reveal>

          <Reveal delay={0.1} className="mt-10">
            <h2 className="flex items-center gap-2 font-display text-2xl text-white">
              <Sparkles size={20} className="text-aqua" /> Le saviez-vous ?
            </h2>
            <ul className="mt-5 space-y-3">
              {species.facts.map((fact) => (
                <li key={fact} className="glass rounded-2xl px-5 py-4 text-sm text-stone-300">
                  {fact}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="glass relative h-72 overflow-hidden rounded-3xl">
            <Suspense fallback={null}>
              <SpeciesOrb color={species.gradient[1]} />
            </Suspense>
            <p className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-xs text-stone-400">
              Bougez la souris pour faire pivoter l’orbe
            </p>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-br from-gold-400/15 to-transparent p-6">
            <Crown className="text-gold-400" />
            <h3 className="mt-3 font-display text-xl text-white">Fiche experte Premium</h3>
            <p className="mt-2 text-sm text-stone-400">
              Données de terrain détaillées, cartes de répartition et PDF téléchargeable pour {species.name}.
            </p>
            <div className="mt-5">
              <MagneticButton variant="primary" onClick={onPremium} className="w-full">
                <FileDown size={16} /> Débloquer la fiche
              </MagneticButton>
            </div>
          </div>
        </aside>
      </div>

      <div className="container-x mt-24">
        <Reveal>
          <h2 className="section-title text-center">Découvrez plus</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {related.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.1}>
              <button
                type="button"
                onClick={() => onSelect(s)}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/10 text-left"
              >
                <SpeciesImage
                  species={s}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-mineral-950 via-mineral-950/30 to-transparent" />
                <div className="absolute bottom-0 p-5">
                  <h3 className="font-display text-xl text-white">{s.name}</h3>
                  <p className="text-xs italic text-stone-300">{s.scientific}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </article>
  )
}
