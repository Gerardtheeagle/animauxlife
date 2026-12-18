import { useState } from 'react'
import type { Species } from '../../types'

interface SpeciesImageProps {
  species: Species
  className?: string
}

/** Image d'espèce avec repli élégant (dégradé + emoji) si l'URL ne charge pas. */
export function SpeciesImage({ species, className = '' }: SpeciesImageProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        role="img"
        aria-label={species.name}
        className={`flex items-center justify-center ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 35%, ${species.gradient[1]}, ${species.gradient[0]} 75%)`,
        }}
      >
        <span className="select-none text-8xl opacity-80 drop-shadow-2xl" aria-hidden>
          {species.emoji}
        </span>
      </div>
    )
  }

  return (
    <img
      src={species.image}
      alt={species.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
