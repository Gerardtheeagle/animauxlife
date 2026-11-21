import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { BookOpen, Camera, FlaskConical, MapPin, Radio, Telescope } from 'lucide-react'
import { Reveal } from '../ui/Reveal'

const METHODS = [
  {
    icon: Camera,
    color: '#22e5ff',
    title: 'Cameras-pieges',
    desc: "Des milliers de capteurs automatiques photographient et filment la faune nocturne sans la deranger, revelant des comportements jamais observes.",
  },
  {
    icon: Radio,
    color: '#d9b84a',
    title: 'Telemetrie GPS',
    desc: "Des colliers et balises satellites tracent les deplacements migratoires sur des milliers de kilometres, cartographiant des couloirs vitaux.",
  },
  {
    icon: FlaskConical,
    color: '#4fb67a',
    title: 'ADN environnemental',
    desc: "Un echantillon d'eau ou de sol contient des traces d'ADN de toutes les especes presentes. Une revolution pour le monitoring de la biodiversite.",
  },
  {
    icon: Telescope,
    color: '#a88418',
    title: 'Observation satellite',
    desc: "L'imagerie a haute resolution permet de compter des troupeaux d'elephants depuis l'espace, a l'echelle d'un continent.",
  },
  {
    icon: MapPin,
    color: '#7ccf9d',
    title: 'Science citoyenne',
    desc: "Des applications mobiles permettent a des millions de personnes de soumettre leurs observations, creant la plus grande base de donnees de terrain.",
  },
  {
    icon: BookOpen,
    color: '#f3e3a3',
    title: 'Ethologie de terrain',
    desc: "Des chercheurs suivent les memes groupes d'animaux pendant des decennies, documentant l'apprentissage culturel et les dynasties sociales.",
  },
]

function LabCircuit() {
  return (
    <svg viewBox="0 0 400 220" fill="none" className="w-full opacity-30" aria-hidden>
      {[40, 110, 180].map((y, i) => (
        <motion.line
          key={`h${i}`}
          x1="20" y1={y} x2="380" y2={y}
          stroke="#d9b84a" strokeWidth="0.8" strokeDasharray="4 6"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, delay: i * 0.2, ease: 'easeOut' }}
        />
      ))}
      {[60, 140, 220, 300].map((cx, i) => (
        <motion.circle
          key={`n${i}`}
          cx={cx} cy={i % 2 === 0 ? 40 : 110}
          r="5" fill="#d9b84a"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.6 + i * 0.15 }}
        />
      ))}
      {[60, 220].map((cx, i) => (
        <motion.line
          key={`v${i}`}
          x1={cx} y1={40} x2={cx} y2={180}
          stroke="#22e5ff" strokeWidth="0.8" strokeDasharray="3 5"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 1 + i * 0.3, ease: 'easeOut' }}
        />
      ))}
    </svg>
  )
}

export function ScienceSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start end', 'end start'] })
  const bgX = useTransform(scrollYProgress, [0, 1], ['-4%', '4%'])

  return (
    <section ref={containerRef} className="section-y relative overflow-hidden">
      <motion.div
        aria-hidden
        style={{ x: bgX }}
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        initial={false}
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </motion.div>

      <div className="container-x relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Methodes scientifiques</span>
          <h2 className="section-title mt-5">
            Comment les chercheurs{' '}
            <span className="text-gradient">etudient la faune</span>
          </h2>
          <p className="mt-4 text-stone-400">
            Des techniques de terrain a la biologie moleculaire, les outils de la zoologie moderne ont ete revolutionnes en deux decennies.
          </p>
        </Reveal>

        <div className="mx-auto mt-10 max-w-lg">
          <LabCircuit />
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {METHODS.map(({ icon: Icon, color, title, desc }, i) => {
            const fromLeft = i % 2 === 0
            return (
              <motion.div
                key={title}
                initial={{ opacity: 0, x: fromLeft ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.7, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="glass group rounded-3xl p-6 transition-all hover:-translate-y-1 hover:shadow-gold"
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ background: `${color}18`, color }}
                >
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 font-display text-lg text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">{desc}</p>

                <motion.div
                  className="mt-5 h-0.5 origin-left rounded-full"
                  style={{ background: color }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.3 + i * 0.08 }}
                />
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
