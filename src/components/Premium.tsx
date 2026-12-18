import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Crown, Download, FileDown, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { CURRENCIES, PRICES, REGULAR_PRICES, formatPrice, savings } from '../data/pricing'
import type { Billing, CurrencyCode } from '../types'
import { MagneticButton } from './ui/MagneticButton'
import { Reveal } from './ui/Reveal'
import { PaymentModal } from './PaymentModal'

const BENEFITS = [
  { icon: FileDown, title: 'Fiches expertes', text: 'Données de terrain, cartes de répartition et analyses détaillées.' },
  { icon: Download, title: 'PDF téléchargeables', text: 'Emportez chaque fiche hors ligne, en haute qualité.' },
  { icon: Sparkles, title: 'Accès anticipé', text: 'Nouveaux contenus 3D et documentaires avant tout le monde.' },
]

function Price({ amount, currency }: { amount: number; currency: CurrencyCode }) {
  const text = formatPrice(amount, currency)
  return (
    <span className="relative inline-block h-[1.15em] overflow-hidden align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="inline-block whitespace-nowrap"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

interface PlanCardProps {
  billing: Billing
  name: string
  currency: CurrencyCode
  features: string[]
  buttonLabel: string
  isBundle?: boolean
  onSelect: (b: Billing) => void
}

function PlanCard({ billing, name, currency, features, buttonLabel, isBundle, onSelect }: PlanCardProps) {
  const price = PRICES[currency][billing]
  const regular = REGULAR_PRICES[currency][billing]
  const saved = savings(billing, currency)

  return (
    <div
      className={`relative flex h-full flex-col rounded-3xl p-8 transition ${
        isBundle
          ? 'border-2 border-gold-400/70 bg-gradient-to-b from-gold-400/15 to-mineral-900/80 shadow-[0_0_40px_rgba(212,175,55,0.18)] scale-[1.03]'
          : 'glass'
      }`}
    >
      {isBundle && (
        <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-gold-300 to-gold-500 px-5 py-1.5 text-xs font-bold uppercase tracking-wider text-mineral-950 shadow-gold">
          🔥 Meilleure offre
        </span>
      )}

      <h3 className="font-display text-2xl text-white">{name}</h3>

      {/* Prix promo */}
      <p className="mt-4 text-4xl font-semibold text-white sm:text-5xl">
        <Price amount={price} currency={currency} />
      </p>

      {/* Prix habituel barré */}
      <p className="mt-1 text-sm text-stone-500">
        <span className="line-through">Prix habituel : {formatPrice(regular, currency)}</span>
      </p>

      {/* Économie (bundle uniquement) */}
      {isBundle && (
        <p className="mt-1 text-sm font-semibold text-gold-400">
          Vous économisez {formatPrice(saved, currency)} !
        </p>
      )}

      <p className="mt-2 text-xs text-stone-500">Paiement unique</p>

      <ul className="mt-6 flex-1 space-y-3 text-sm text-stone-300">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <Check size={16} className="mt-0.5 shrink-0 text-gold-400" />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {isBundle ? (
          <button
            onClick={() => onSelect(billing)}
            className="w-full rounded-full bg-gradient-to-r from-gold-300 to-gold-500 py-3.5 text-sm font-bold text-mineral-950 shadow-gold transition hover:brightness-110 active:scale-95"
          >
            {buttonLabel}
          </button>
        ) : (
          <MagneticButton variant="ghost" onClick={() => onSelect(billing)} className="w-full">
            {buttonLabel}
          </MagneticButton>
        )}
      </div>
    </div>
  )
}

export function Premium() {
  const [currency, setCurrency] = useState<CurrencyCode>('XOF')
  const [checkout, setCheckout] = useState<Billing | null>(null)
  const closeCheckout = useCallback(() => setCheckout(null), [])

  const domestiqueFeatures = [
    '25 fiches PDF (Animaux domestiques)',
    'Fiches expertes détaillées (Vie, alimentation, etc.)',
    'Téléchargement immédiat',
    'Sans publicité',
  ]

  const bundleFeatures = [
    '75 fiches PDF au total',
    '50 fiches Sauvage + 25 fiches Domestique',
    'Fiches expertes détaillées (Vie, alimentation, etc.)',
    'Téléchargement immédiat',
    'Sans publicité',
  ]

  const sauvageFeatures = [
    '50 fiches PDF (Animaux sauvages)',
    'Fiches expertes détaillées (Vie, alimentation, etc.)',
    'Téléchargement immédiat',
    'Sans publicité',
  ]

  return (
    <section id="premium" className="section-y relative">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 h-96 bg-gradient-to-b from-transparent via-gold-500/[0.06] to-transparent" />
      <div className="container-x relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            <Crown size={14} /> Premium
          </span>
          <h2 className="section-title mt-5">
            Devenez <span className="text-gradient">Membre Premium</span>
          </h2>
          <p className="mt-4 text-stone-400">
            Débloquez l'expérience complète et financez directement des projets de conservation sur le terrain.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08}>
              <div className="glass group h-full rounded-3xl p-6 text-center transition hover:-translate-y-1 hover:border-gold-400/40 hover:shadow-gold">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-gold-400 transition group-hover:scale-110">
                  <Icon size={24} />
                </span>
                <h3 className="mt-4 font-display text-lg text-white">{title}</h3>
                <p className="mt-2 text-sm text-stone-400">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Sélecteur de devise */}
        <Reveal className="mt-16 flex flex-col items-center gap-3">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Choisissez votre devise</p>
          <div role="radiogroup" aria-label="Devise" className="glass flex flex-wrap justify-center gap-1 rounded-full p-1.5">
            {CURRENCIES.map((c) => (
              <button
                key={c.code}
                type="button"
                role="radio"
                aria-checked={currency === c.code}
                aria-label={c.name}
                onClick={() => setCurrency(c.code)}
                className="relative rounded-full px-5 py-2 text-sm font-semibold text-stone-300 transition-colors hover:text-white aria-checked:text-mineral-950"
              >
                {currency === c.code && (
                  <motion.span
                    layoutId="currency-pill"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 shadow-gold"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{c.label}</span>
              </button>
            ))}
          </div>
        </Reveal>

        {/* Plans — 3 colonnes */}
        <div className="mx-auto mt-12 grid max-w-5xl items-center gap-6 md:grid-cols-3">
          <Reveal delay={0} variant="scale">
            <PlanCard
              billing="monthly"
              name="Domestique"
              currency={currency}
              features={domestiqueFeatures}
              buttonLabel="Choisir Domestique"
              onSelect={setCheckout}
            />
          </Reveal>

          <Reveal delay={0.1} variant="scale">
            <PlanCard
              billing="bundle"
              name="Pack Intégral (Sauvage + Domestique)"
              currency={currency}
              features={bundleFeatures}
              buttonLabel="Obtenir le Pack"
              isBundle
              onSelect={setCheckout}
            />
          </Reveal>

          <Reveal delay={0.2} variant="scale">
            <PlanCard
              billing="annual"
              name="Sauvage"
              currency={currency}
              features={sauvageFeatures}
              buttonLabel="Choisir Sauvage"
              onSelect={setCheckout}
            />
          </Reveal>
        </div>

        <p className="mt-10 flex items-center justify-center gap-2 text-center text-xs text-stone-500">
          <ShieldCheck size={14} className="text-forest-300" />
          Visa · Mastercard · PayPal · Wave · Orange Money — paiement unique sécurisé
        </p>
      </div>

      <AnimatePresence>
        {checkout && (
          <PaymentModal
            key="payment"
            billing={checkout}
            currency={currency}
            onClose={closeCheckout}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
