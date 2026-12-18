import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { CountUp } from '../ui/CountUp'
import { Reveal } from '../ui/Reveal'

const STATS = [
  { value: 8700000, suffix: '+', label: 'especes animales estimees sur Terre', color: '#4fb67a' },
  { value: 40000, suffix: '+', label: 'especes menacees recensees par l\'UICN', color: '#e8742a' },
  { value: 69, suffix: ' %', label: 'de declin des populations vertebrees depuis 1970', color: '#d9b84a' },
  { value: 190, suffix: '+', label: 'pays engages dans la biodiversite mondiale', color: '#22e5ff' },
]

function RadarLines() {
  return (
    <svg viewBox="0 0 500 500" className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden>
      {[80, 150, 220, 290, 360].map((r, i) => (
        <motion.circle
          key={r}
          cx={250} cy={250} r={r}
          stroke="#d9b84a" strokeWidth="1" fill="none"
          initial={{ opacity: 0, scale: 0.5 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: i * 0.2, ease: 'easeOut' }}
        />
      ))}
      {[0, 45, 90, 135].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        return (
          <motion.line
            key={angle}
            x1={250} y1={250}
            x2={250 + 360 * Math.cos(rad)} y2={250 + 360 * Math.sin(rad)}
            stroke="#d9b84a" strokeWidth="0.6"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.5 + i * 0.1 }}
          />
        )
      })}
    </svg>
  )
}

export function WorldStatsSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 0.4, 1], [0.92, 1, 0.96])

  return (
    <section ref={containerRef} className="section-y relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-mineral-950/0 via-mineral-900/60 to-mineral-950/0" />

      <motion.div style={{ scale }} className="container-x relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">La biodiversite en chiffres</span>
          <h2 className="section-title mt-5">
            Un monde animal{' '}
            <span className="text-gradient">sous pression</span>
          </h2>
          <p className="mt-4 text-stone-400">
            Les donnees scientifiques dressent un portrait sans detour : la faune mondiale traverse une crise sans precedent. Comprendre, c'est deja agir.
          </p>
        </Reveal>

        <div className="relative mx-auto mt-16 max-w-4xl">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-[380px] w-[380px]">
              <RadarLines />
            </div>
          </div>

          <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map(({ value, suffix, label, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="glass rounded-3xl p-6 text-center"
                style={{ borderColor: `${color}22` }}
              >
                <div className="relative mx-auto mb-4 flex h-20 w-20 items-center justify-center">
                  <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
                    <circle cx="40" cy="40" r="35" stroke="rgba(255,255,255,0.05)" strokeWidth="4" fill="none" />
                    <motion.circle
                      cx="40" cy="40" r="35"
                      stroke={color} strokeWidth="4" fill="none"
                      strokeDasharray={`${2 * Math.PI * 35}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 35 }}
                      whileInView={{ strokeDashoffset: 2 * Math.PI * 35 * 0.25 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, delay: 0.4 + i * 0.15, ease: 'easeOut' }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span style={{ color }} className="text-2xl">●</span>
                </div>

                <CountUp
                  to={value}
                  suffix={suffix}
                  duration={2.5}
                  className="font-display text-3xl font-semibold text-white"
                />
                <p className="mt-2 text-xs leading-relaxed text-stone-400">{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
