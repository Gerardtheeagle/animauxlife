import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  /** 'up' (défaut) | 'scale' */
  variant?: 'up' | 'scale'
}

export function Reveal({ children, delay = 0, className = '', variant = 'up' }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: variant === 'up' ? 40 : 0, scale: variant === 'scale' ? 0.92 : 1 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
