import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Check, CreditCard, Loader2, Lock, Smartphone, Wallet, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { PRICES, formatPrice, getCurrency } from '../data/pricing'
import type { Billing, CurrencyCode } from '../types'
import { Field, inputCls } from './ui/Field'
import { MagneticButton } from './ui/MagneticButton'

type Method = 'card' | 'paypal' | 'wave' | 'orange'
type Status = 'idle' | 'processing' | 'success'
type Errors = Partial<Record<string, string>>

interface PaymentModalProps {
  billing: Billing
  currency: CurrencyCode
  onClose: () => void
}

interface MethodDef {
  id: Method
  label: string
  hint: string
  icon: LucideIcon
}

const METHODS: MethodDef[] = [
  { id: 'card', label: 'Carte bancaire', hint: 'Visa · Mastercard', icon: CreditCard },
  { id: 'paypal', label: 'PayPal', hint: 'Compte PayPal', icon: Wallet },
  { id: 'wave', label: 'Wave', hint: 'Mobile money', icon: Smartphone },
  { id: 'orange', label: 'Orange Money', hint: 'Mobile money', icon: Smartphone },
]

const DIAL_CODES = [
  { code: '+225', label: 'Côte d’Ivoire' },
  { code: '+221', label: 'Sénégal' },
  { code: '+223', label: 'Mali' },
  { code: '+226', label: 'Burkina Faso' },
  { code: '+228', label: 'Togo' },
  { code: '+229', label: 'Bénin' },
  { code: '+237', label: 'Cameroun' },
]

const formatCard = (v: string) =>
  v
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim()

const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

function luhn(num: string): boolean {
  const digits = num.replace(/\D/g, '')
  if (digits.length < 13) return false
  let sum = 0
  let alt = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i])
    if (alt) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    alt = !alt
  }
  return sum % 10 === 0
}

function cardBrand(num: string): 'Visa' | 'Mastercard' | null {
  const d = num.replace(/\D/g, '')
  if (d.startsWith('4')) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard'
  return null
}

function expiryValid(v: string): boolean {
  const m = /^(\d{2})\/(\d{2})$/.exec(v)
  if (!m) return false
  const month = Number(m[1])
  const year = 2000 + Number(m[2])
  if (month < 1 || month > 12) return false
  const now = new Date()
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1)
}

const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export function PaymentModal({ billing, currency, onClose }: PaymentModalProps) {
  const cfa = getCurrency(currency).cfa
  const [method, setMethod] = useState<Method>(cfa ? 'wave' : 'card')
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Errors>({})

  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [email, setEmail] = useState('')
  const [dial, setDial] = useState('+225')
  const [phone, setPhone] = useState('')

  const timer = useRef<number | undefined>(undefined)
  const amount = PRICES[currency][billing]
  const total = formatPrice(amount, currency)
  const planLabel = billing === 'annual' ? 'Sauvage' : billing === 'bundle' ? 'Pack Intégral' : 'Domestique'

  // Ordre des moyens de paiement : mobile money en premier pour le FCFA
  const methods = cfa
    ? [...METHODS].sort((a, b) => Number(b.id === 'wave' || b.id === 'orange') - Number(a.id === 'wave' || a.id === 'orange'))
    : METHODS

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      window.clearTimeout(timer.current)
    }
  }, [onClose])

  const validate = (): Errors => {
    const e: Errors = {}
    if (method === 'card') {
      if (cardName.trim().length < 2) e.cardName = 'Nom du titulaire requis.'
      if (!luhn(cardNumber)) e.cardNumber = 'Numéro de carte invalide.'
      if (!expiryValid(expiry)) e.expiry = 'Date invalide (MM/AA).'
      if (!/^\d{3,4}$/.test(cvc)) e.cvc = 'CVC invalide.'
    } else if (method === 'paypal') {
      if (!emailValid(email)) e.email = 'Adresse e-mail invalide.'
    } else {
      const digits = phone.replace(/\D/g, '')
      if (digits.length < 8 || digits.length > 10) e.phone = 'Numéro de téléphone invalide.'
    }
    return e
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return
    setStatus('processing')
    // Simulation : remplacez par l'appel à votre prestataire de paiement
    timer.current = window.setTimeout(() => setStatus('success'), 1900)
  }

  const switchMethod = (m: Method) => {
    setMethod(m)
    setErrors({})
  }

  const brand = cardBrand(cardNumber)

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
        initial={{ y: 60, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 60, opacity: 0, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        className="relative max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-mineral-900/95 p-6 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>

        {status === 'success' ? (
          <div className="flex flex-col items-center py-10 text-center">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-forest-500/20 text-forest-300 shadow-[0_0_40px_rgba(79,182,122,0.4)]"
            >
              <Check size={40} />
            </motion.span>
            <h2 id="payment-title" className="mt-6 font-display text-3xl text-white">
              Bienvenue chez AnimauxLife Premium !
            </h2>
            <p className="mt-3 max-w-md text-sm text-stone-400">
              {planLabel} — {total}. Ceci est une simulation : aucun paiement réel n’a été effectué.
            </p>
            <div className="mt-8">
              <MagneticButton variant="primary" onClick={onClose}>
                Continuer
              </MagneticButton>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="payment-title" className="font-display text-3xl text-white">
              Paiement sécurisé
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              {planLabel} · <span className="font-semibold text-gold-300">{total}</span>
            </p>

            <div role="tablist" aria-label="Moyen de paiement" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {methods.map(({ id, label, hint, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={method === id}
                  onClick={() => switchMethod(id)}
                  className={`rounded-2xl border px-3 py-3 text-left transition ${
                    method === id
                      ? 'border-gold-400/70 bg-gold-400/10 shadow-gold'
                      : 'border-white/10 bg-white/5 hover:border-white/25'
                  }`}
                >
                  <Icon size={18} className={method === id ? 'text-gold-400' : 'text-stone-400'} />
                  <span className="mt-2 block text-sm font-medium text-white">{label}</span>
                  <span className="block text-[11px] text-stone-500">{hint}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              {method === 'card' && (
                <>
                  <Field label="Titulaire de la carte" htmlFor="pay-name" error={errors.cardName}>
                    <input
                      id="pay-name"
                      className={inputCls}
                      autoComplete="cc-name"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Nom Prénom"
                    />
                  </Field>
                  <Field
                    label="Numéro de carte"
                    htmlFor="pay-number"
                    error={errors.cardNumber}
                    hint="Carte de test : 4242 4242 4242 4242"
                  >
                    <div className="relative">
                      <input
                        id="pay-number"
                        className={`${inputCls} pr-24`}
                        inputMode="numeric"
                        autoComplete="cc-number"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCard(e.target.value))}
                        placeholder="0000 0000 0000 0000"
                      />
                      {brand && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-white/10 px-2 py-0.5 text-xs font-semibold text-white">
                          {brand}
                        </span>
                      )}
                    </div>
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Expiration" htmlFor="pay-exp" error={errors.expiry}>
                      <input
                        id="pay-exp"
                        className={inputCls}
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                        placeholder="MM/AA"
                      />
                    </Field>
                    <Field label="CVC" htmlFor="pay-cvc" error={errors.cvc}>
                      <input
                        id="pay-cvc"
                        className={inputCls}
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        maxLength={4}
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                        placeholder="123"
                      />
                    </Field>
                  </div>
                </>
              )}

              {method === 'paypal' && (
                <Field
                  label="E-mail PayPal"
                  htmlFor="pay-email"
                  error={errors.email}
                  hint="Vous serez redirigé vers PayPal pour confirmer le paiement."
                >
                  <input
                    id="pay-email"
                    type="email"
                    className={inputCls}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                  />
                </Field>
              )}

              {(method === 'wave' || method === 'orange') && (
                <div className="grid grid-cols-[auto_1fr] gap-3">
                  <Field label="Pays" htmlFor="pay-dial">
                    <select
                      id="pay-dial"
                      className={`${inputCls} pr-8`}
                      value={dial}
                      onChange={(e) => setDial(e.target.value)}
                    >
                      {DIAL_CODES.map((d) => (
                        <option key={d.code} value={d.code} className="bg-mineral-900">
                          {d.code} {d.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label={`Numéro ${method === 'wave' ? 'Wave' : 'Orange Money'}`}
                    htmlFor="pay-phone"
                    error={errors.phone}
                    hint="Vous validerez le paiement sur votre téléphone."
                  >
                    <input
                      id="pay-phone"
                      type="tel"
                      className={inputCls}
                      inputMode="tel"
                      autoComplete="tel-national"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
                      placeholder="07 00 00 00 00"
                    />
                  </Field>
                </div>
              )}
            </div>

            <div className="mt-7">
              <MagneticButton type="submit" variant="primary" disabled={status === 'processing'} className="w-full">
                {status === 'processing' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Traitement en cours…
                  </>
                ) : (
                  <>
                    <Lock size={16} /> Payer {total}
                  </>
                )}
              </MagneticButton>
            </div>

            <p className="mt-4 text-center text-xs text-stone-500">
              Mode démonstration : aucune somme n’est débitée et aucune donnée n’est enregistrée.
            </p>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
