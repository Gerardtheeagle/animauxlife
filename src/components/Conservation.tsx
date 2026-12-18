import { motion } from 'framer-motion'
import { Eye, HeartHandshake, Leaf, ShieldCheck } from 'lucide-react'
import { SPECIES } from '../data/species'
import { STATUS_META, STATUS_ORDER } from '../data/status'
import { CountUp } from './ui/CountUp'
import { Reveal } from './ui/Reveal'

const FIGURES = [
  { to: 40000, suffix: '+', label: 'Espèces menacées', note: 'selon la Liste rouge de l’UICN' },
  { to: 1, suffix: ' M', label: 'Espèces en risque d’extinction', note: 'estimation IPBES, 2019' },
  { to: 30, suffix: ' %', label: 'Terres et mers à protéger', note: 'objectif mondial 2030' },
]

const ACTIONS = [
  { icon: Eye, title: 'Observer & signaler', text: 'Participez aux comptages et signalez vos observations pour aider les chercheurs.' },
  { icon: HeartHandshake, title: 'Soutenir le terrain', text: 'Une partie des abonnements Premium finance des programmes locaux de protection.' },
  { icon: ShieldCheck, title: 'Consommer responsable', text: 'Privilégiez les produits certifiés et refusez ceux issus du trafic d’espèces.' },
]

export function Conservation() {
  const counts = STATUS_ORDER.map((code) => ({
    code,
    n: SPECIES.filter((s) => s.status === code).length,
  }))
  const max = Math.max(...counts.map((c) => c.n), 1)

  return (
    <section id="conservation" className="section-y relative">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            <Leaf size={14} /> Conservation
          </span>
          <h2 className="section-title mt-5">
            Protéger le vivant, <span className="text-gradient">une espèce à la fois</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {FIGURES.map((f, i) => (
            <Reveal key={f.label} delay={i * 0.1} variant="scale">
              <div className="glass h-full rounded-3xl p-7 text-center">
                <CountUp to={f.to} suffix={f.suffix} className="font-display text-5xl font-semibold text-gold-300" />
                <p className="mt-3 font-medium text-white">{f.label}</p>
                <p className="mt-1 text-xs text-stone-500">{f.note}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="glass rounded-3xl p-7">
              <h3 className="font-display text-2xl text-white">Statuts UICN du catalogue</h3>
              <p className="mt-1 text-sm text-stone-400">Répartition des fiches présentées sur AnimauxLife.</p>
              <ul className="mt-6 space-y-4">
                {counts.map(({ code, n }) => (
                  <li key={code}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-stone-200">
                        <span className="font-semibold" style={{ color: STATUS_META[code].hex }}>
                          {code}
                        </span>{' '}
                        · {STATUS_META[code].label}
                      </span>
                      <span className="text-stone-400">{n}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(n / max) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.1, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: STATUS_META[code].hex }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <div className="space-y-4">
            {ACTIONS.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="glass flex gap-5 rounded-3xl p-6 transition hover:border-gold-400/30">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-500/20 text-forest-300">
                    <Icon size={22} />
                  </span>
                  <div>
                    <h3 className="font-display text-xl text-white">{title}</h3>
                    <p className="mt-1 text-sm text-stone-400">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
