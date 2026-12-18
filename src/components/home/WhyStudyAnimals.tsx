import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Dna, Globe2, Microscope, TreePine } from 'lucide-react'
import { Reveal } from '../ui/Reveal'

const PILLARS = [
  {
    icon: Microscope,
    color: 'text-aqua',
    bg: 'bg-aqua/10 border-aqua/20',
    title: 'Ethologie',
    desc: "L'etude du comportement animal dans son environnement naturel revele des modes d'apprentissage, de communication et d'organisation sociale qui font echo aux societes humaines.",
  },
  {
    icon: Dna,
    color: 'text-forest-300',
    bg: 'bg-forest-500/10 border-forest-400/20',
    title: 'Genomique',
    desc: "Sequencer le genome des especes menacees permet de comprendre leur evolution, detecter leur vulnerabilite aux maladies et concevoir des programmes de reproduction adaptes.",
  },
  {
    icon: Globe2,
    color: 'text-gold-300',
    bg: 'bg-gold-400/10 border-gold-400/20',
    title: 'Ecologie',
    desc: "Les animaux sont des indicateurs de sante des ecosystemes. Leur suivi revele les desequilibres climatiques avant qu'ils n'affectent les humains.",
  },
  {
    icon: TreePine,
    color: 'text-forest-400',
    bg: 'bg-forest-500/10 border-forest-400/20',
    title: 'Conservation',
    desc: "Chaque espece occupe une niche ecologique unique. Sa disparition entraine des reactions en chaine imprevues sur l'ensemble de la biodiversite planetaire.",
  },
]

export function WhyStudyAnimals() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start end', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])

  return (
    <section ref={containerRef} className="section-y relative overflow-hidden">
      <motion.div
        aria-hidden
        style={{ y: bgY }}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[600px] -translate-y-1/2"
      >
        <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-forest-500/10 blur-[120px]" />
        <div className="absolute right-1/4 top-10 h-80 w-80 rounded-full bg-aqua/[0.07] blur-[100px]" />
      </motion.div>

      <div className="container-x relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">Pourquoi etudier les animaux ?</span>
          <h2 className="section-title mt-5">
            La faune, miroir de la{' '}
            <span className="text-gradient">sante du monde</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-stone-400">
            Chaque discipline scientifique liee aux animaux produit des connaissances qui beneficient a l'ensemble du vivant. Observer, comprendre et proteger la faune, c'est investir dans l'avenir de la planete.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, color, bg, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6, transition: { duration: 0.3 } }}
              className={`group relative overflow-hidden rounded-3xl border p-6 ${bg} backdrop-blur-sm transition-shadow hover:shadow-gold`}
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/[0.03] blur-2xl transition-all duration-500 group-hover:scale-150" />
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${bg} ${color}`}>
                <Icon size={22} />
              </span>
              <h3 className="mt-5 font-display text-xl text-white">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-400">{desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.blockquote
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-20 max-w-2xl text-center"
        >
          <p className="font-display text-2xl italic leading-relaxed text-stone-200 sm:text-3xl">
            "Dans chaque animal, il y a quelque chose de merveilleux."
          </p>
          <footer className="mt-4 text-sm text-stone-500">
            — Aristote, <cite>Les Parties des animaux</cite>
          </footer>
        </motion.blockquote>
      </div>
    </section>
  )
}
