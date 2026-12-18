import { useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

type Variant = 'primary' | 'ghost' | 'aqua'

interface MagneticButtonProps {
  children: ReactNode
  variant?: Variant
  onClick?: () => void
  type?: 'button' | 'submit'
  className?: string
  disabled?: boolean
  /** Intensité de l'attraction magnétique (0 – 1) */
  strength?: number
  ariaLabel?: string
}

interface Ripple {
  id: number
  x: number
  y: number
  size: number
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-mineral-950 shadow-gold hover:shadow-gold-lg animate-glow-pulse',
  ghost:
    'border border-white/20 bg-white/5 text-white backdrop-blur-md hover:border-gold-400/60 hover:shadow-gold',
  aqua: 'border border-aqua/40 bg-aqua/10 text-aqua hover:shadow-aqua',
}

const FILL: Record<Variant, string> = {
  primary: 'bg-white/35',
  ghost: 'bg-gold-400/20',
  aqua: 'bg-aqua/20',
}

let rippleId = 0

export function MagneticButton({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  className = '',
  disabled = false,
  strength = 0.3,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.2 })
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.2 })
  const [ripples, setRipples] = useState<Ripple[]>([])

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current
    if (!el || disabled) return
    const r = el.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current
    if (el && !disabled) {
      const r = el.getBoundingClientRect()
      const size = Math.max(r.width, r.height) * 2
      const ripple: Ripple = {
        id: ++rippleId,
        x: e.clientX - r.left - size / 2,
        y: e.clientY - r.top - size / 2,
        size,
      }
      setRipples((prev) => [...prev, ripple])
    }
    onClick?.()
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      disabled={disabled}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-3.5 text-sm font-semibold transition-shadow duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
      {/* Remplissage fluide au survol */}
      <span
        aria-hidden
        className={`absolute inset-0 translate-y-full rounded-[inherit] transition-transform duration-500 ease-out group-hover:translate-y-0 ${FILL[variant]}`}
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden
          initial={{ scale: 0, opacity: 0.45 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          onAnimationComplete={() => setRipples((prev) => prev.filter((p) => p.id !== r.id))}
          className="pointer-events-none absolute rounded-full bg-white/60"
          style={{ left: r.x, top: r.y, width: r.size, height: r.size }}
        />
      ))}
    </motion.button>
  )
}
