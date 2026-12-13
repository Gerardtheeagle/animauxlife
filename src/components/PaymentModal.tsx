// import { useEffect, useRef, useState } from 'react'
// import type { FormEvent } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { motion } from 'framer-motion'
// import { CreditCard, Loader2, Lock, Mail, Smartphone, Wallet, X } from 'lucide-react'
// import type { LucideIcon } from 'lucide-react'
// import { usePayment } from 'geniuspay-react'
// import { PRICES, formatPrice, getCurrency } from '../data/pricing'
// import type { Billing, CurrencyCode } from '../types'
// import { Field, inputCls } from './ui/Field'
// import { MagneticButton } from './ui/MagneticButton'
// import HCaptchaLib from '@hcaptcha/react-hcaptcha'
// import { HCaptcha } from './ui/HCaptcha'
// import { savePendingOrder, sendPaymentEmail } from '../services/emailService'

// type Method = 'card' | 'paypal' | 'wave' | 'orange'
// type Errors = Partial<Record<string, string>>

// interface PaymentModalProps {
//   billing: Billing
//   currency: CurrencyCode
//   onClose: () => void
// }

// interface MethodDef {
//   id: Method
//   label: string
//   hint: string
//   icon: LucideIcon
// }

// const METHODS: MethodDef[] = [
//   { id: 'card',   label: 'Carte bancaire', hint: 'Visa · Mastercard', icon: CreditCard },
//   { id: 'paypal', label: 'PayPal',          hint: 'Compte PayPal',    icon: Wallet },
//   { id: 'wave',   label: 'Wave',            hint: 'Mobile money',     icon: Smartphone },
//   { id: 'orange', label: 'Orange Money',    hint: 'Mobile money',     icon: Smartphone },
// ]

// const DIAL_CODES = [
//   { code: '+225', label: "Côte d'Ivoire" },
//   { code: '+221', label: 'Sénégal' },
//   { code: '+223', label: 'Mali' },
//   { code: '+226', label: 'Burkina Faso' },
//   { code: '+228', label: 'Togo' },
//   { code: '+229', label: 'Bénin' },
//   { code: '+237', label: 'Cameroun' },
// ]

// const PLAN_LABELS: Record<Billing, string> = {
//   annual:  'Sauvage',
//   monthly: 'Domestique',
//   bundle:  'Pack Intégral',
// }

// const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// const formatCard = (v: string) =>
//   v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

// const formatExpiry = (v: string) => {
//   const d = v.replace(/\D/g, '').slice(0, 4)
//   return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
// }

// export function PaymentModal({ billing, currency, onClose }: PaymentModalProps) {
//   const navigate = useNavigate()
//   const { pay, isLoading, error: payError } = usePayment()

//   const cfa = getCurrency(currency).cfa
//   const [method,     setMethod]     = useState<Method>(cfa ? 'wave' : 'card')
//   const [errors,     setErrors]     = useState<Errors>({})
//   const [email,      setEmail]      = useState('')
//   const [cardName,   setCardName]   = useState('')
//   const [cardNumber, setCardNumber] = useState('')
//   const [expiry,     setExpiry]     = useState('')
//   const [cvc,        setCvc]        = useState('')
//   const [dial,       setDial]       = useState('+225')
//   const [phone,      setPhone]      = useState('')
//   const [isSending,  setIsSending]  = useState(false)

//   const captchaRef = useRef<HCaptchaLib>(null)
//   const [captchaToken, setCaptchaToken] = useState<string | null>(null)

//   const planLabel = PLAN_LABELS[billing]
//   const amount    = PRICES[currency][billing]
//   const total     = formatPrice(amount, currency)

//   // Fermeture au clavier + blocage du scroll
//   useEffect(() => {
//     const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
//     document.addEventListener('keydown', onKey)
//     const prev = document.body.style.overflow
//     document.body.style.overflow = 'hidden'
//     return () => {
//       document.removeEventListener('keydown', onKey)
//       document.body.style.overflow = prev
//     }
//   }, [onClose])

//   const methods = cfa
//     ? [...METHODS].sort(
//         (a, b) =>
//           Number(b.id === 'wave' || b.id === 'orange') -
//           Number(a.id === 'wave' || a.id === 'orange'),
//       )
//     : METHODS

//   const validate = (): Errors => {
//     const e: Errors = {}
//     if (!emailValid(email)) e.email = 'Adresse e-mail invalide.'
//     if (!captchaToken)      e.captcha = 'Veuillez valider le captcha.'
//     if (method === 'card') {
//       if (cardName.trim().length < 2)             e.cardName   = 'Nom du titulaire requis.'
//       if (cardNumber.replace(/\s/g, '').length < 13) e.cardNumber = 'Numéro de carte invalide.'
//       if (!/^\d{2}\/\d{2}$/.test(expiry))         e.expiry     = 'Date invalide (MM/AA).'
//       if (!/^\d{3,4}$/.test(cvc))                 e.cvc        = 'CVC invalide.'
//     } else if (method !== 'paypal') {
//       const digits = phone.replace(/\D/g, '')
//       if (digits.length < 8 || digits.length > 10) e.phone = 'Numéro de téléphone invalide.'
//     }
//     return e
//   }

//   const submit = async (ev: FormEvent) => {
//     ev.preventDefault()
//     const e = validate()
//     setErrors(e)
//     if (Object.keys(e).length > 0) return

//     // URL vers laquelle GeniusPay redirige l'utilisateur après paiement
//     const returnUrl = `${window.location.origin}/telechargement?plan=${billing}&email=${encodeURIComponent(email)}`

//     try {
//       const payment = await pay({
//         amount,
//         currency,
//         description: `AnimauxLife — Plan ${planLabel}`,
//         customer:    { email },
//         metadata:    { plan: billing, product: 'AnimauxLife Premium', email },
//         successUrl:  returnUrl,
//         errorUrl:    `${window.location.origin}/premium`,
//       } as Parameters<typeof pay>[0])

//       if (payment?.paymentUrl) {
//         // ── Paiement asynchrone (carte, PayPal…) ──────────────────────────────
//         // GeniusPay redirige l'utilisateur vers son portail externe.
//         // On stocke plan + email en sessionStorage AVANT de quitter la page.
//         // La page /telechargement les récupérera au retour si les query params
//         // venaient à manquer.
//         savePendingOrder(billing, email)
//         window.location.href = payment.paymentUrl

//       } else {
//         // ── Paiement synchrone (mobile money confirmé immédiatement) ──────────
//         setIsSending(true)
//         try {
//           await sendPaymentEmail({ toEmail: email, plan: billing })
//         } catch (err) {
//           // L'email n'a pas pu être envoyé, mais le paiement est validé.
//           // La page /telechargement gérera une 2e tentative.
//           console.warn('Email non envoyé immédiatement :', err)
//         }
//         setIsSending(false)
//         navigate(`/telechargement?plan=${billing}&email=${encodeURIComponent(email)}`)
//         onClose()
//       }
//     } catch {
//       captchaRef.current?.resetCaptcha()
//       setCaptchaToken(null)
//     }
//   }

//   const busy = isLoading || isSending

//   return (
//     <motion.div
//       className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//     >
//       <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />

//       <motion.div
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="payment-title"
//         initial={{ y: 60, opacity: 0, scale: 0.96 }}
//         animate={{ y: 0, opacity: 1, scale: 1 }}
//         exit={{ y: 60, opacity: 0, scale: 0.96 }}
//         transition={{ type: 'spring', stiffness: 260, damping: 28 }}
//         className="relative max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-mineral-900/95 p-6 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-8"
//       >
//         <button
//           type="button"
//           onClick={onClose}
//           aria-label="Fermer"
//           className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white"
//         >
//           <X size={18} />
//         </button>

//         <form onSubmit={submit} noValidate>
//           <h2 id="payment-title" className="font-display text-3xl text-white">
//             Paiement sécurisé
//           </h2>
//           <p className="mt-1 text-sm text-stone-400">
//             {planLabel} · <span className="font-semibold text-gold-300">{total}</span>
//           </p>

//           {/* ── Email ──────────────────────────────────────────────── */}
//           <div className="mt-6">
//             <Field
//               label="Votre adresse e-mail"
//               htmlFor="pay-email"
//               error={errors.email}
//               hint="Vos PDF seront envoyés à cette adresse après paiement."
//             >
//               <div className="relative">
//                 <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-stone-500">
//                   <Mail size={15} />
//                 </span>
//                 <input
//                   id="pay-email"
//                   type="email"
//                   autoComplete="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="vous@exemple.com"
//                   className={`${inputCls} pl-9`}
//                   disabled={busy}
//                 />
//               </div>
//             </Field>
//           </div>

//           {/* ── Méthode de paiement ───────────────────────────────── */}
//           <div
//             role="tablist"
//             aria-label="Moyen de paiement"
//             className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4"
//           >
//             {methods.map(({ id, label, hint, icon: Icon }) => (
//               <button
//                 key={id}
//                 type="button"
//                 role="tab"
//                 aria-selected={method === id}
//                 onClick={() => { setMethod(id); setErrors({}) }}
//                 disabled={busy}
//                 className={`rounded-2xl border px-3 py-3 text-left transition ${
//                   method === id
//                     ? 'border-gold-400/70 bg-gold-400/10 shadow-gold'
//                     : 'border-white/10 bg-white/5 hover:border-white/25'
//                 }`}
//               >
//                 <Icon size={18} className={method === id ? 'text-gold-400' : 'text-stone-400'} />
//                 <span className="mt-2 block text-sm font-medium text-white">{label}</span>
//                 <span className="block text-[11px] text-stone-500">{hint}</span>
//               </button>
//             ))}
//           </div>

//           {/* ── Champs selon la méthode ───────────────────────────── */}
//           <div className="mt-6 space-y-4">
//             {method === 'card' && (
//               <>
//                 <Field label="Titulaire" htmlFor="pay-name" error={errors.cardName}>
//                   <input
//                     id="pay-name" className={inputCls} autoComplete="cc-name"
//                     value={cardName} onChange={(e) => setCardName(e.target.value)}
//                     placeholder="Nom Prénom" disabled={busy}
//                   />
//                 </Field>
//                 <Field label="Numéro de carte" htmlFor="pay-number" error={errors.cardNumber}>
//                   <input
//                     id="pay-number" className={inputCls} inputMode="numeric"
//                     autoComplete="cc-number" value={cardNumber}
//                     onChange={(e) => setCardNumber(formatCard(e.target.value))}
//                     placeholder="0000 0000 0000 0000" disabled={busy}
//                   />
//                 </Field>
//                 <div className="grid grid-cols-2 gap-4">
//                   <Field label="Expiration" htmlFor="pay-exp" error={errors.expiry}>
//                     <input
//                       id="pay-exp" className={inputCls} inputMode="numeric"
//                       autoComplete="cc-exp" value={expiry}
//                       onChange={(e) => setExpiry(formatExpiry(e.target.value))}
//                       placeholder="MM/AA" disabled={busy}
//                     />
//                   </Field>
//                   <Field label="CVC" htmlFor="pay-cvc" error={errors.cvc}>
//                     <input
//                       id="pay-cvc" className={inputCls} inputMode="numeric"
//                       autoComplete="cc-csc" maxLength={4} value={cvc}
//                       onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
//                       placeholder="123" disabled={busy}
//                     />
//                   </Field>
//                 </div>
//               </>
//             )}

//             {method === 'paypal' && (
//               <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-400">
//                 Vous serez redirigé vers PayPal pour finaliser le paiement.
//               </p>
//             )}

//             {(method === 'wave' || method === 'orange') && (
//               <div className="grid grid-cols-[auto_1fr] gap-3">
//                 <Field label="Pays" htmlFor="pay-dial">
//                   <select
//                     id="pay-dial" className={`${inputCls} pr-8`}
//                     value={dial} onChange={(e) => setDial(e.target.value)} disabled={busy}
//                   >
//                     {DIAL_CODES.map((d) => (
//                       <option key={d.code} value={d.code} className="bg-mineral-900">
//                         {d.code} {d.label}
//                       </option>
//                     ))}
//                   </select>
//                 </Field>
//                 <Field
//                   label={method === 'wave' ? 'Numéro Wave' : 'Numéro Orange Money'}
//                   htmlFor="pay-phone"
//                   error={errors.phone}
//                   hint="Vous validerez le paiement sur votre téléphone."
//                 >
//                   <input
//                     id="pay-phone" type="tel" className={inputCls} inputMode="tel"
//                     autoComplete="tel-national" value={phone}
//                     onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
//                     placeholder="07 00 00 00 00" disabled={busy}
//                   />
//                 </Field>
//               </div>
//             )}
//           </div>

//           {/* ── hCaptcha ──────────────────────────────────────────── */}
//           <div className="mt-6 flex flex-col items-start gap-1">
//             <HCaptcha
//               ref={captchaRef}
//               onVerify={(token) => {
//                 setCaptchaToken(token)
//                 setErrors((prev) => ({ ...prev, captcha: undefined }))
//               }}
//               onExpire={() => setCaptchaToken(null)}
//             />
//             {errors.captcha && (
//               <p role="alert" className="text-xs text-red-400">{errors.captcha}</p>
//             )}
//           </div>

//           {/* ── Erreur GeniusPay ──────────────────────────────────── */}
//           {payError && (
//             <div className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
//               {(payError as Error).message ?? 'Erreur de paiement. Veuillez réessayer.'}
//             </div>
//           )}

//           {/* ── Bouton ───────────────────────────────────────────── */}
//           <div className="mt-7">
//             <MagneticButton
//               type="submit"
//               variant="primary"
//               disabled={busy}
//               className="w-full"
//             >
//               {busy ? (
//                 <>
//                   <Loader2 size={18} className="animate-spin" />
//                   {isSending ? 'Envoi des fiches…' : 'Traitement en cours…'}
//                 </>
//               ) : (
//                 <><Lock size={16} /> Payer {total}</>
//               )}
//             </MagneticButton>
//           </div>

//           <p className="mt-4 text-center text-xs text-stone-500">
//             Paiement sécurisé via GeniusPay · Vos PDF seront envoyés par e-mail après confirmation.
//           </p>
//         </form>
//       </motion.div>
//     </motion.div>
//   )
// }

// Modifie 1

// import { useEffect, useRef, useState } from 'react'
// import type { FormEvent } from 'react'
// import { motion } from 'framer-motion'
// import { CreditCard, Loader2, Lock, Mail, Smartphone, X } from 'lucide-react'
// import type { LucideIcon } from 'lucide-react'
// import { usePayment } from 'geniuspay-react'
// import { PRICES, formatPrice, getCurrency } from '../data/pricing'
// import type { Billing, CurrencyCode } from '../types'
// import { Field, inputCls } from './ui/Field'
// import { MagneticButton } from './ui/MagneticButton'
// import HCaptchaLib from '@hcaptcha/react-hcaptcha'
// import { HCaptcha } from './ui/HCaptcha'
// import { savePendingOrder } from '../services/emailService'

// type Method = 'card' | 'wave' | 'orange'
// type Errors = Partial<Record<string, string>>

// interface PaymentModalProps {
//   billing: Billing
//   currency: CurrencyCode
//   onClose: () => void
// }

// interface MethodDef {
//   id: Method
//   label: string
//   hint: string
//   icon: LucideIcon
// }

// const METHODS: MethodDef[] = [
//   { id: 'card',   label: 'Carte bancaire', hint: 'Visa · Mastercard', icon: CreditCard },
//   { id: 'wave',   label: 'Wave',            hint: 'Mobile money',     icon: Smartphone },
//   { id: 'orange', label: 'Orange Money',    hint: 'Mobile money',     icon: Smartphone },
// ]

// const DIAL_CODES = [
//   { code: '+225', country: 'CI', label: "Côte d'Ivoire" },
//   { code: '+221', country: 'SN', label: 'Sénégal' },
//   { code: '+223', country: 'ML', label: 'Mali' },
//   { code: '+226', country: 'BF', label: 'Burkina Faso' },
//   { code: '+228', country: 'TG', label: 'Togo' },
//   { code: '+229', country: 'BJ', label: 'Bénin' },
//   { code: '+237', country: 'CM', label: 'Cameroun' },
// ]

// // Noms des moyens de paiement attendus par GeniusPay
// const GATEWAY_METHODS: Record<Method, string> = {
//   card:   'card',
//   wave:   'wave',
//   orange: 'orange_money',
// }

// const PLAN_LABELS: Record<Billing, string> = {
//   annual:  'Sauvage',
//   monthly: 'Domestique',
//   bundle:  'Pack Intégral',
// }

// const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// export function PaymentModal({ billing, currency, onClose }: PaymentModalProps) {
//   const { pay, isLoading, error: payError } = usePayment()

//   const cfa = getCurrency(currency).cfa
//   const [method,     setMethod]     = useState<Method>(cfa ? 'wave' : 'card')
//   const [errors,     setErrors]     = useState<Errors>({})
//   const [email,      setEmail]      = useState('')
//   const [dial,       setDial]       = useState('+225')
//   const [phone,      setPhone]      = useState('')

//   const captchaRef = useRef<HCaptchaLib>(null)
//   const [captchaToken, setCaptchaToken] = useState<string | null>(null)

//   const planLabel = PLAN_LABELS[billing]
//   const amount    = PRICES[currency][billing]
//   const total     = formatPrice(amount, currency)

//   // Fermeture au clavier + blocage du scroll
//   useEffect(() => {
//     const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
//     document.addEventListener('keydown', onKey)
//     const prev = document.body.style.overflow
//     document.body.style.overflow = 'hidden'
//     return () => {
//       document.removeEventListener('keydown', onKey)
//       document.body.style.overflow = prev
//     }
//   }, [onClose])

//   const methods = cfa
//     ? [...METHODS].sort(
//         (a, b) =>
//           Number(b.id === 'wave' || b.id === 'orange') -
//           Number(a.id === 'wave' || a.id === 'orange'),
//       )
//     : METHODS

//   const validate = (): Errors => {
//     const e: Errors = {}
//     if (!emailValid(email)) e.email = 'Adresse e-mail invalide.'
//     if (!captchaToken)      e.captcha = 'Veuillez valider le captcha.'
//     if (method !== 'card') {
//       const digits = phone.replace(/\D/g, '')
//       if (digits.length < 8 || digits.length > 10) e.phone = 'Numéro de téléphone invalide.'
//     }
//     return e
//   }

//   const submit = async (ev: FormEvent) => {
//     ev.preventDefault()
//     const e = validate()
//     setErrors(e)
//     if (Object.keys(e).length > 0) return

//     // URL vers laquelle GeniusPay redirige l'utilisateur après paiement
//     const returnUrl = `${window.location.origin}/telechargement?plan=${billing}&email=${encodeURIComponent(email)}`

//     const customer =
//       method === 'card'
//         ? { email }
//         : {
//             email,
//             phone:   `${dial}${phone.replace(/\D/g, '')}`,
//             country: DIAL_CODES.find((d) => d.code === dial)?.country,
//           }

//     const resetCaptcha = () => {
//       captchaRef.current?.resetCaptcha()
//       setCaptchaToken(null)
//     }

//     try {
//       // On garde plan + e-mail en sessionStorage AVANT de quitter la page
//       savePendingOrder(billing, email)

//       const payment = await pay({
//         amount,
//         currency,
//         paymentMethod: GATEWAY_METHODS[method],
//         description:   `AnimauxLife — Plan ${planLabel}`,
//         customer,
//         metadata:      { plan: billing, product: 'AnimauxLife Premium', email },
//         successUrl:    returnUrl,
//         errorUrl:      `${window.location.origin}/premium`,
//       } as Parameters<typeof pay>[0])

//       // Sans page de paiement, rien n'est payé : on ne livre jamais les PDF ici
//       if (!payment?.paymentUrl) {
//         setErrors({ pay: "Impossible d'ouvrir la page de paiement. Veuillez réessayer." })
//         resetCaptcha()
//         return
//       }

//       window.location.href = payment.paymentUrl
//     } catch (err) {
//        console.error('Erreur lors de l\'appel à GeniusPay:', err) // 👈 Ajoutez ceci
//       // Le message d'erreur GeniusPay est affiché via payError
//       resetCaptcha()
//     }
//   }

//   const busy = isLoading

//   return (
//     <motion.div
//       className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//     >
//       <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />

//       <motion.div
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="payment-title"
//         initial={{ y: 60, opacity: 0, scale: 0.96 }}
//         animate={{ y: 0, opacity: 1, scale: 1 }}
//         exit={{ y: 60, opacity: 0, scale: 0.96 }}
//         transition={{ type: 'spring', stiffness: 260, damping: 28 }}
//         className="relative max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-mineral-900/95 p-6 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-8"
//       >
//         <button
//           type="button"
//           onClick={onClose}
//           aria-label="Fermer"
//           className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white"
//         >
//           <X size={18} />
//         </button>

//         <form onSubmit={submit} noValidate>
//           <h2 id="payment-title" className="font-display text-3xl text-white">
//             Paiement sécurisé
//           </h2>
//           <p className="mt-1 text-sm text-stone-400">
//             {planLabel} · <span className="font-semibold text-gold-300">{total}</span>
//           </p>

//           {/* ── Email ──────────────────────────────────────────────── */}
//           <div className="mt-6">
//             <Field
//               label="Votre adresse e-mail"
//               htmlFor="pay-email"
//               error={errors.email}
//               hint="Vos PDF seront envoyés à cette adresse après paiement."
//             >
//               <div className="relative">
//                 <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-stone-500">
//                   <Mail size={15} />
//                 </span>
//                 <input
//                   id="pay-email"
//                   type="email"
//                   autoComplete="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="vous@exemple.com"
//                   className={`${inputCls} pl-9`}
//                   disabled={busy}
//                 />
//               </div>
//             </Field>
//           </div>

//           {/* ── Méthode de paiement ───────────────────────────────── */}
//           <div
//             role="tablist"
//             aria-label="Moyen de paiement"
//             className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3"
//           >
//             {methods.map(({ id, label, hint, icon: Icon }) => (
//               <button
//                 key={id}
//                 type="button"
//                 role="tab"
//                 aria-selected={method === id}
//                 onClick={() => { setMethod(id); setErrors({}) }}
//                 disabled={busy}
//                 className={`rounded-2xl border px-3 py-3 text-left transition ${
//                   method === id
//                     ? 'border-gold-400/70 bg-gold-400/10 shadow-gold'
//                     : 'border-white/10 bg-white/5 hover:border-white/25'
//                 }`}
//               >
//                 <Icon size={18} className={method === id ? 'text-gold-400' : 'text-stone-400'} />
//                 <span className="mt-2 block text-sm font-medium text-white">{label}</span>
//                 <span className="block text-[11px] text-stone-500">{hint}</span>
//               </button>
//             ))}
//           </div>

//           {/* ── Champs selon la méthode ───────────────────────────── */}
//           <div className="mt-6 space-y-4">
//             {method === 'card' && (
//               <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-400">
//                 Vous saisirez votre carte sur la page sécurisée GeniusPay.
//               </p>
//             )}

//             {(method === 'wave' || method === 'orange') && (
//               <div className="grid grid-cols-[auto_1fr] gap-3">
//                 <Field label="Pays" htmlFor="pay-dial">
//                   <select
//                     id="pay-dial" className={`${inputCls} pr-8`}
//                     value={dial} onChange={(e) => setDial(e.target.value)} disabled={busy}
//                   >
//                     {DIAL_CODES.map((d) => (
//                       <option key={d.code} value={d.code} className="bg-mineral-900">
//                         {d.code} {d.label}
//                       </option>
//                     ))}
//                   </select>
//                 </Field>
//                 <Field
//                   label={method === 'wave' ? 'Numéro Wave' : 'Numéro Orange Money'}
//                   htmlFor="pay-phone"
//                   error={errors.phone}
//                   hint="Vous validerez le paiement sur votre téléphone."
//                 >
//                   <input
//                     id="pay-phone" type="tel" className={inputCls} inputMode="tel"
//                     autoComplete="tel-national" value={phone}
//                     onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
//                     placeholder="07 00 00 00 00" disabled={busy}
//                   />
//                 </Field>
//               </div>
//             )}
//           </div>

//           {/* ── hCaptcha ──────────────────────────────────────────── */}
//           <div className="mt-6 flex flex-col items-start gap-1">
//             <HCaptcha
//               ref={captchaRef}
//               onVerify={(token) => {
//                 setCaptchaToken(token)
//                 setErrors((prev) => ({ ...prev, captcha: undefined }))
//               }}
//               onExpire={() => setCaptchaToken(null)}
//             />
//             {errors.captcha && (
//               <p role="alert" className="text-xs text-red-400">{errors.captcha}</p>
//             )}
//           </div>

//           {/* ── Erreur GeniusPay ──────────────────────────────────── */}
//           {(payError || errors.pay) && (
//             <div role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
//               {errors.pay ?? (payError as Error).message ?? 'Erreur de paiement. Veuillez réessayer.'}
//             </div>
//           )}

//           {/* ── Bouton ───────────────────────────────────────────── */}
//           <div className="mt-7">
//             <MagneticButton
//               type="submit"
//               variant="primary"
//               disabled={busy}
//               className="w-full"
//             >
//               {busy ? (
//                 <>
//                   <Loader2 size={18} className="animate-spin" />
//                   Traitement en cours…
//                 </>
//               ) : (
//                 <><Lock size={16} /> Payer {total}</>
//               )}
//             </MagneticButton>
//           </div>

//           <p className="mt-4 text-center text-xs text-stone-500">
//             Paiement sécurisé via GeniusPay · Vos PDF seront envoyés par e-mail après confirmation.
//           </p>
//         </form>
//       </motion.div>
//     </motion.div>
//   )
// }

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Loader2, Lock, Mail, Smartphone, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { PaymentButton } from 'geniuspay-react' // 👈 Import du composant officiel
// import type { PaymentMethod } from 'geniuspay-react'
import { PRICES, formatPrice, getCurrency } from '../data/pricing'
import type { Billing, CurrencyCode } from '../types'
import { Field, inputCls } from './ui/Field'
import HCaptchaLib from '@hcaptcha/react-hcaptcha'
import { HCaptcha } from './ui/HCaptcha'
import { savePendingOrder } from '../services/emailService'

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

const GATEWAY_METHODS = {
  card:   'card',
  wave:   'wave',
  orange: 'orange_money',
} as const

const PLAN_LABELS: Record<Billing, string> = {
  annual:  'Sauvage',
  monthly: 'Domestique',
  bundle:  'Pack Intégral',
}

const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export function PaymentModal({ billing, currency, onClose }: PaymentModalProps) {
  const cfa = getCurrency(currency).cfa
  const [method,     setMethod]     = useState<Method>(cfa ? 'wave' : 'card')
  const [errors,     setErrors]     = useState<Errors>({})
  const [email,      setEmail]      = useState('')
  const [dial,       setDial]       = useState('+225')
  const [phone,      setPhone]      = useState('')

  const captchaRef = useRef<HCaptchaLib>(null)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  // État pour afficher une erreur si le SDK échoue à lancer le paiement
  const [payError, setPayError] = useState<string | null>(null)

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

    // On sauvegarde la commande AVANT que GeniusPay ne redirige l'utilisateur
    savePendingOrder(billing, email)
    return true
  }

  const customer =
    method === 'card'
      ? { email }
      : {
          name: 'Client AnimauxLife',
          email,
          phone: `${dial}${phone.replace(/\D/g, '')}`,
          country: DIAL_CODES.find((d) => d.code === dial)?.country?.toLowerCase(),
        }

  const returnUrl = `${window.location.origin}/telechargement?plan=${billing}&email=${encodeURIComponent(email)}`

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

        {/* Formulaire HTML classique remplacé par un div, PaymentButton gère le clic */}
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
            {methods.map(({ id, label, hint, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={method === id}
                onClick={() => { setMethod(id); setErrors({}); setPayError(null) }}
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

          {/* ── Champs selon la méthode ───────────────────────────── */}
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
                    {DIAL_CODES.map((d) => (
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

          {/* ── Erreur de paiement (SDK) ─────────────────────────── */}
          {payError && (
            <div role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {payError}
            </div>
          )}

          {/* ── Bouton de paiement officiel ──────────────────────── */}
          <div className="mt-7">
            <PaymentButton
              amount={amount}
              currency={currency}
              paymentMethod={GATEWAY_METHODS[method]}
              description={`AnimauxLife — Plan ${planLabel}`}
              customer={customer}
              metadata={{ plan: billing, product: 'AnimauxLife Premium', email }}
              successUrl={returnUrl}
              errorUrl={`${window.location.origin}/premium`}
              onBeforePayment={handleBeforePayment}
              onSuccess={(payment) => {
                console.log('Paiement réussi', payment.reference)
              }}
              onError={(error) => {
                console.error('Erreur de paiement', error)
                setPayError(error.message ?? 'Erreur de paiement. Veuillez réessayer.')
                captchaRef.current?.resetCaptcha()
                setCaptchaToken(null)
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 py-3.5 text-sm font-bold text-mineral-950 shadow-gold transition hover:brightness-110 active:scale-95 disabled:opacity-70"
            >
              <Lock size={16} /> Payer {total}
            </PaymentButton>
          </div>

          <p className="mt-4 text-center text-xs text-stone-500">
            Paiement sécurisé via GeniusPay · Vos PDF seront envoyés par e-mail après confirmation.
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}