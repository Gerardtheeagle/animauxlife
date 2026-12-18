interface LogoProps {
  size?: number
  withText?: boolean
  className?: string
}

export function Logo({ size = 36, withText = true, className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Logo AnimauxLife">
        <defs>
          <linearGradient id="al-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3e3a3" />
            <stop offset="100%" stopColor="#c9a227" />
          </linearGradient>
        </defs>
        <g fill="url(#al-gold)">
          <ellipse cx="10" cy="22" rx="3.8" ry="5.2" transform="rotate(-20 10 22)" />
          <ellipse cx="19" cy="12.5" rx="4" ry="5.5" transform="rotate(-8 19 12.5)" />
          <ellipse cx="29" cy="12.5" rx="4" ry="5.5" transform="rotate(8 29 12.5)" />
          <ellipse cx="38" cy="22" rx="3.8" ry="5.2" transform="rotate(20 38 22)" />
          <path d="M24 44c-8 0-13-4.9-13-9.4 0-4.5 4.5-7.6 9-7.6 1.9 0 3 .8 4 .8s2.1-.8 4-.8c4.5 0 9 3.1 9 7.6 0 4.5-5 9.4-13 9.4z" />
        </g>
        {/* Nervure de feuille intégrée à la coussinet */}
        <path
          d="M24 41V32.5M24 37l3.2-2.6M24 37l-3.2-2.6"
          stroke="#0a2018"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {withText && (
        <span className="font-display text-xl font-semibold tracking-tight text-white">
          Animaux<span className="text-gold-400">Life</span>
        </span>
      )}
    </span>
  )
}
