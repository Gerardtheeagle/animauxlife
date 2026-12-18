import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Loader2, Lock, Mail, Smartphone, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { PRICES, formatPrice, getCurrency } from '../data/pricing'
import type { Billing, CurrencyCode } from '../types'
import { Field, inputCls } from './ui/Field'
import HCaptchaLib from '@hcaptcha/react-hcaptcha'
import { HCaptcha } from './ui/HCaptcha'
import { createGeniusPayPayment, savePendingOrder } from '../services/paymentService'

type Method = 'card' | 'wave' | 'orange'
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
  { id: 'card',   label: 'Carte bancaire', hint: 'Visa · Mastercard', icon: CreditCard },
  { id: 'wave',   label: 'Wave',            hint: 'Mobile money',     icon: Smartphone },
  { id: 'orange', label: 'Orange Money',    hint: 'Mobile money',     icon: Smartphone },
]

const DIAL_CODES = [
  { code: '+225', country: 'CI', label: "Côte d'Ivoire" },
  { code: '+221', country: 'SN', label: 'Sénégal' },
  { code: '+223', country: 'ML', label: 'Mali' },
  { code: '+226', country: 'BF', label: 'Burkina Faso' },
  { code: '+228', country: 'TG', label: 'Togo' },
  { code: '+229', country: 'BJ', label: 'Bénin' },
  { code: '+237', country: 'CM', label: 'Cameroun' },
]

const PLAN_LABELS: Record<Billing, string> = {
  annual:  'Sauvage',
  monthly: 'Domestique',
  bundle:  'Pack Intégral',
}

const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export function PaymentModal({ billing, currency, onClose }: PaymentModalProps) {
  const cfa = getCurrency(currency).cfa
  const [method,     setMethod]     = useState<Method>(currency === 'XOF' ? 'wave' : 'card')
  const [errors,     setErrors]     = useState<Errors>({})
  const [email,      setEmail]      = useState('')
  const [dial,       setDial]       = useState('+225')
  const [phone,      setPhone]      = useState('')

  const captchaRef = useRef<HCaptchaLib>(null)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  // État du lancement de paiement côté serveur
  const [payError, setPayError] = useState<string | null>(null)
  const [paymentLoading, setPaymentLoading] = useState(false)

  const planLabel = PLAN_LABELS[billing]
  const amount    = PRICES[currency][billing]
  const total     = formatPrice(amount, currency)

  // Fermeture au clavier + blocage du scroll
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const methods = cfa
    ? [...METHODS].sort(
        (a, b) =>
          Number(b.id === 'wave' || b.id === 'orange') -
          Number(a.id === 'wave' || a.id === 'orange'),
      )
    : METHODS

  const validate = (): Errors => {
    const e: Errors = {}
    if (!emailValid(email)) e.email = 'Adresse e-mail invalide.'
    if (!captchaToken)      e.captcha = 'Veuillez valider le captcha.'
    if (method !== 'card') {
      const digits = phone.replace(/\D/g, '')
      if (digits.length < 8 || digits.length > 10) e.phone = 'Numéro de téléphone invalide.'
    }
    return e
  }

  const handleBeforePayment = (): boolean => {
    setPayError(null)
    const e = validate()
    setErrors(e)
    
    if (Object.keys(e).length > 0) {
      return false // Annule le paiement si le formulaire est invalide
    }

    return true
  }

  const handlePay = async () => {
    if (paymentLoading || !handleBeforePayment()) return

    if (currency === 'XAF') {
      setPayError('GeniusPay ne prend pas actuellement en charge le XAF pour cette intégration. Choisissez XOF, EUR ou USD.')
      return
    }
    if (method !== 'card' && currency !== 'XOF') {
      setPayError('Wave et Orange Money doivent être réglés en XOF. Choisissez XOF ou utilisez la carte bancaire.')
      return
    }

    setPaymentLoading(true)
    try {
      const selectedCountry = DIAL_CODES.find((item) => item.code === dial)?.country
      const payment = await createGeniusPayPayment({
        plan: billing,
        currency,
        method,
        email: email.trim(),
        phone: method === 'card' ? undefined : `${dial}${phone.replace(/\D/g, '')}`,
        country: method === 'card' ? undefined : selectedCountry,
      })

      savePendingOrder({
        plan: billing,
        email: email.trim(),
        reference: payment.reference,
        createdAt: Date.now(),
      })
      window.location.assign(payment.paymentUrl)
    } catch (error) {
      console.error('Erreur de création du paiement GeniusPay :', error)
      setPayError(error instanceof Error ? error.message : 'Impossible de démarrer le paiement. Veuillez réessayer.')
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } finally {
      setPaymentLoading(false)
    }
  }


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

        {/* Formulaire et choix du moyen de paiement */}
        <div>
          <h2 id="payment-title" className="font-display text-3xl text-white">
            Paiement sécurisé
          </h2>
          <p className="mt-1 text-sm text-stone-400">
            {planLabel} · <span className="font-semibold text-gold-300">{total}</span>
          </p>

          {/* ── Email ──────────────────────────────────────────────── */}
          <div className="mt-6">
            <Field
              label="Votre adresse e-mail"
              htmlFor="pay-email"
              error={errors.email}
              hint="Vos PDF seront envoyés à cette adresse après paiement."
            >
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-stone-500">
                  <Mail size={15} />
                </span>
                <input
                  id="pay-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  className={`${inputCls} pl-9`}
                />
              </div>
            </Field>
          </div>

          {/* ── Méthode de paiement ───────────────────────────────── */}
          <div
            role="tablist"
            aria-label="Moyen de paiement"
            className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3"
          >
            {methods.map(({ id, label, hint, icon: Icon }) => {
              const unavailable = currency === 'XAF' || (id !== 'card' && currency !== 'XOF')
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={method === id}
                  disabled={unavailable || paymentLoading}
                  onClick={() => { setMethod(id); if (id === 'wave') setDial('+225'); setErrors({}); setPayError(null) }}
                  className={`rounded-2xl border px-3 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    method === id
                      ? 'border-gold-400/70 bg-gold-400/10 shadow-gold'
                      : 'border-white/10 bg-white/5 hover:border-white/25'
                  }`}
                >
                  <Icon size={18} className={method === id ? 'text-gold-400' : 'text-stone-400'} />
                  <span className="mt-2 block text-sm font-medium text-white">{label}</span>
                  <span className="block text-[11px] text-stone-500">{unavailable && id !== 'card' ? 'Disponible en XOF' : hint}</span>
                </button>
              )
            })}
          </div>

          {/* ── Champs selon la méthode ───────────────────────────── */}
          {currency !== 'XOF' && currency !== 'XAF' && (
            <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-stone-400">
              Wave et Orange Money sont proposés en XOF. Pour un paiement en {currency}, utilisez la carte bancaire.
            </p>
          )}
          {currency === 'XAF' && (
            <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
              Cette devise n’est pas encore prise en charge par l’API Marchand GeniusPay utilisée ici. Sélectionnez XOF, EUR ou USD.
            </p>
          )}
          <div className="mt-6 space-y-4">
            {method === 'card' && (
              <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-400">
                Vous saisirez votre carte sur la page sécurisée GeniusPay.
              </p>
            )}

            {(method === 'wave' || method === 'orange') && (
              <div className="grid grid-cols-[auto_1fr] gap-3">
                <Field label="Pays" htmlFor="pay-dial">
                  <select
                    id="pay-dial" className={`${inputCls} pr-8`}
                    value={dial} onChange={(e) => setDial(e.target.value)}
                  >
                    {DIAL_CODES.filter((d) => method === 'wave' ? d.country === 'CI' : ['CI', 'SN', 'ML', 'BF'].includes(d.country)).map((d) => (
                      <option key={d.code} value={d.code} className="bg-mineral-900">
                        {d.code} {d.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label={method === 'wave' ? 'Numéro Wave' : 'Numéro Orange Money'}
                  htmlFor="pay-phone"
                  error={errors.phone}
                  hint="Vous validerez le paiement sur votre téléphone."
                >
                  <input
                    id="pay-phone" type="tel" className={inputCls} inputMode="tel"
                    autoComplete="tel-national" value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
                    placeholder="07 00 00 00 00"
                  />
                </Field>
              </div>
            )}
          </div>

          {/* ── hCaptcha ──────────────────────────────────────────── */}
          <div className="mt-6 flex flex-col items-start gap-1">
            <HCaptcha
              ref={captchaRef}
              onVerify={(token) => {
                setCaptchaToken(token)
                setErrors((prev) => ({ ...prev, captcha: undefined }))
              }}
              onExpire={() => setCaptchaToken(null)}
            />
            {errors.captcha && (
              <p role="alert" className="text-xs text-red-400">{errors.captcha}</p>
            )}
          </div>

          {/* ── Erreur de paiement ───────────────────────────────── */}
          {payError && (
            <div role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {payError}
            </div>
          )}

          {/* ── Création sécurisée du paiement côté serveur ───────── */}
          <div className="mt-7">
            <button
              type="button"
              onClick={handlePay}
              disabled={paymentLoading || currency === 'XAF'}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 py-3.5 text-sm font-bold text-mineral-950 shadow-gold transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paymentLoading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
              {paymentLoading ? 'Préparation du paiement…' : `Payer ${total}`}
            </button>
          </div>

          <p className="mt-4 text-center text-xs text-stone-500">
            Paiement sécurisé via GeniusPay · Vos PDF seront envoyés par e-mail après confirmation.
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}