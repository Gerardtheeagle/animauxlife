import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Reveal } from '../ui/Reveal'
import { SpeciesImage } from '../ui/SpeciesImage'
import { SPECIES } from '../../data/species'
import type { Species } from '../../types'

const FEATURED_IDS = ['lion', 'elephant', 'dauphin']
const featured = FEATURED_IDS.map((id) => SPECIES.find((s) => s.id === id)!)

interface Card3DProps {
  species: Species
  index: number
  onSelect: (s: Species) => void
}

function Card3D({ species, index, onSelect }: Card3DProps) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { stiffness: 200, damping: 20 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), { stiffness: 200, damping: 20 })
  const glowX = useTransform(x, [-0.5, 0.5], ['0%', '100%'])
  const glowY = useTransform(y, [-0.5, 0.5], ['0%', '100%'])

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 800 }}
    >
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={() => onSelect(species)}
        className="group relative cursor-pointer overflow-hidden rounded-3xl"
      >
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden">
          <SpeciesImage
            species={species}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          {/* Overlay dégradé */}
          <div className="absolute inset-0 bg-gradient-to-t from-mineral-950 via-mineral-950/30 to-transparent" />

          {/* Reflet de lumière dynamique */}
          <motion.div
            style={{ background: `radial-gradient(circle at ${glowX.get()} ${glowY.get()}, rgba(255,255,255,0.08), transparent 60%)` }}
            className="pointer-events-none absolute inset-0"
          />
        </div>

        {/* Contenu carte */}
        <div className="absolute bottom-0 left-0 right-0 p-6" style={{ transform: 'translateZ(30px)' }}>
          <span
            className="mb-2 inline-block rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              background: `${species.gradient[1]}22`,
              color: species.gradient[1],
              border: `1px solid ${species.gradient[1]}44`,
            }}
          >
            {species.category}
          </span>
          <h3 className="font-display text-2xl text-white">{species.name}</h3>
          <p className="mt-1 text-sm italic text-stone-300">{species.scientific}</p>
          <p className="mt-3 line-clamp-2 text-xs text-stone-400">{species.summary}</p>

          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 opacity-0 transition-all duration-300 group-hover:opacity-100">
            Voir la fiche <ArrowRight size={13} />
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}

interface FeaturedSpeciesProps {
  onSelect: (s: Species) => void
}

export function FeaturedSpecies({ onSelect }: FeaturedSpeciesProps) {
  const navigate = useNavigate()

  return (
    <section className="section-y relative">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">À la une</span>
          <h2 className="section-title mt-5">
            Espèces{' '}
            <span className="text-gradient">sous les projecteurs</span>
          </h2>
          <p className="mt-4 text-stone-400">
            Trois espèces emblématiques qui résument la diversité du monde animal — et les défis de leur protection.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {featured.map((s, i) => (
            <Card3D key={s.id} species={s} index={i} onSelect={onSelect} />
          ))}
        </div>

        <Reveal className="mt-12 text-center">
          <button
            onClick={() => navigate('/especes')}
            className="glass inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white transition hover:border-gold-400/40 hover:text-gold-300"
          >
            Explorer tout le catalogue <ArrowRight size={16} />
          </button>
        </Reveal>
      </div>
    </section>
  )
}
