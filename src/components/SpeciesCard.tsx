import { useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { MapPin, Weight } from 'lucide-react'
import type { Species } from '../types'
import { STATUS_META } from '../data/status'
import { SpeciesImage } from './ui/SpeciesImage'

interface SpeciesCardProps {
  species: Species
  onSelect: (species: Species) => void
}

const SPRING = { stiffness: 180, damping: 18, mass: 0.4 }

export function SpeciesCard({ species, onSelect }: SpeciesCardProps) {
  const ref = useRef<HTMLElement>(null)
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)

  const rotateX = useSpring(useTransform(my, [0, 1], [9, -9]), SPRING)
  const rotateY = useSpring(useTransform(mx, [0, 1], [-9, 9]), SPRING)
  const glareX = useTransform(mx, (v) => `${v * 100}%`)
  const glareY = useTransform(my, (v) => `${v * 100}%`)
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.22), transparent 55%)`

  const status = STATUS_META[species.status]

  const handleMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }

  const reset = () => {
    mx.set(0.5)
    my.set(0.5)
  }

  const handleKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(species)
    }
  }

  return (
    <motion.article
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`${species.name} — ${status.label}. Ouvrir la fiche`}
      onClick={() => onSelect(species)}
      onKeyDown={handleKey}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 900, transformStyle: 'preserve-3d' }}
      className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-forest-950 shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-shadow duration-500 hover:border-gold-400/40 hover:shadow-[0_25px_70px_rgba(217,184,74,0.18)]"
    >
      <SpeciesImage
        species={species}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-mineral-950 via-mineral-950/40 to-transparent" />

      <motion.div
        aria-hidden
        style={{ background: glare }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Badge UICN : visible au survol / focus */}
      <span
        className={`absolute left-4 top-4 -translate-y-2 rounded-full border px-3 py-1 text-xs font-semibold opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 ${status.badge}`}
      >
        UICN · {status.label}
      </span>

      <div className="absolute inset-x-0 bottom-0 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">{species.category}</p>
        <h3 className="mt-1 font-display text-2xl font-semibold text-white">{species.name}</h3>
        <p className="text-xs italic text-stone-300">{species.scientific}</p>

        {/* Caractéristiques clés : dévoilées au survol */}
        <div className="grid grid-rows-[0fr] transition-all duration-500 group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <ul className="mt-3 flex flex-wrap gap-2 text-xs text-stone-200">
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 backdrop-blur-md">
                <MapPin size={12} className="text-aqua" /> {species.region}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 backdrop-blur-md">
                <Weight size={12} className="text-aqua" /> {species.weight}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
