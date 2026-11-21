// import { useState } from 'react'
// import type { FormEvent } from 'react'
// import { AnimatePresence, motion } from 'framer-motion'
// import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react'
// import { Field, inputCls } from './ui/Field'
// import { MagneticButton } from './ui/MagneticButton'
// import { Reveal } from './ui/Reveal'

// type Errors = Partial<Record<'name' | 'email' | 'message', string>>

// const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// export function Contact() {
//   const [name, setName] = useState('')
//   const [email, setEmail] = useState('')
//   const [message, setMessage] = useState('')
//   const [errors, setErrors] = useState<Errors>({})
//   const [sent, setSent] = useState(false)

//   const submit = (e: FormEvent) => {
//     e.preventDefault()
//     const next: Errors = {}
//     if (name.trim().length < 2) next.name = 'Veuillez indiquer votre nom.'
//     if (!emailValid(email)) next.email = 'Adresse e-mail invalide.'
//     if (message.trim().length < 10) next.message = 'Votre message est trop court (10 caractères minimum).'
//     setErrors(next)
//     if (Object.keys(next).length > 0) return
//     // Branchez ici votre API / service d'e-mail (Formspree, Resend, EmailJS…)
//     setSent(true)
//     setName('')
//     setEmail('')
//     setMessage('')
//   }

//   return (
//     <section id="contact" className="section-y relative">
//       <div className="container-x">
//         <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
//           <Reveal>
//             <span className="eyebrow">Contact</span>
//             <h2 className="section-title mt-5">
//               Une question ? <span className="text-gradient">Parlons faune.</span>
//             </h2>
//             <p className="mt-4 max-w-md text-stone-400">
//               Partenariat, suggestion de fiche, correction scientifique : notre équipe vous répond sous 48 heures.
//             </p>
//             <ul className="mt-8 space-y-4 text-sm text-stone-300">
//               <li className="flex items-center gap-3">
//                 <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-aqua">
//                   <Mail size={18} />
//                 </span>
//                 contact@animauxlife.com
//               </li>
//               <li className="flex items-center gap-3">
//                 <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-aqua">
//                   <MapPin size={18} />
//                 </span>
//                 Abidjan · Paris · en ligne partout
//               </li>
//             </ul>
//           </Reveal>

//           <Reveal delay={0.1}>
//             <div className="glass-strong relative overflow-hidden rounded-3xl p-6 sm:p-8">
//               <AnimatePresence mode="wait">
//                 {sent ? (
//                   <motion.div
//                     key="sent"
//                     initial={{ opacity: 0, scale: 0.95 }}
//                     animate={{ opacity: 1, scale: 1 }}
//                     exit={{ opacity: 0 }}
//                     className="flex flex-col items-center py-10 text-center"
//                   >
//                     <CheckCircle2 size={48} className="text-forest-300" />
//                     <h3 className="mt-4 font-display text-2xl text-white">Message envoyé</h3>
//                     <p className="mt-2 text-sm text-stone-400">Merci ! Nous vous répondrons très vite.</p>
//                     <button
//                       type="button"
//                       onClick={() => setSent(false)}
//                       className="mt-6 text-sm text-gold-300 underline-offset-4 hover:underline"
//                     >
//                       Envoyer un autre message
//                     </button>
//                   </motion.div>
//                 ) : (
//                   <motion.form
//                     key="form"
//                     onSubmit={submit}
//                     noValidate
//                     initial={{ opacity: 0 }}
//                     animate={{ opacity: 1 }}
//                     exit={{ opacity: 0 }}
//                     className="space-y-5"
//                   >
//                     <Field label="Nom" htmlFor="c-name" error={errors.name}>
//                       <input
//                         id="c-name"
//                         className={inputCls}
//                         autoComplete="name"
//                         value={name}
//                         onChange={(e) => setName(e.target.value)}
//                         placeholder="Votre nom"
//                       />
//                     </Field>
//                     <Field label="E-mail" htmlFor="c-email" error={errors.email}>
//                       <input
//                         id="c-email"
//                         type="email"
//                         className={inputCls}
//                         autoComplete="email"
//                         value={email}
//                         onChange={(e) => setEmail(e.target.value)}
//                         placeholder="vous@exemple.com"
//                       />
//                     </Field>
//                     <Field label="Message" htmlFor="c-message" error={errors.message}>
//                       <textarea
//                         id="c-message"
//                         rows={5}
//                         className={`${inputCls} resize-none`}
//                         value={message}
//                         onChange={(e) => setMessage(e.target.value)}
//                         placeholder="Écrivez votre message…"
//                       />
//                     </Field>
//                     <MagneticButton type="submit" variant="primary" className="w-full">
//                       <Send size={16} /> Envoyer le message
//                     </MagneticButton>
//                   </motion.form>
//                 )}
//               </AnimatePresence>
//             </div>
//           </Reveal>
//         </div>
//       </div>
//     </section>
//   )
// }

import { useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Mail, MapPin, Send, Phone } from 'lucide-react'
import { Field, inputCls } from './ui/Field'
import { MagneticButton } from './ui/MagneticButton'
import { Reveal } from './ui/Reveal'

type Errors = Partial<Record<'name' | 'email' | 'message', string>>

const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// On récupère l'URL de l'API depuis les variables d'environnement de Vite
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState(false)

  // États pour la gestion de l'API
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError('') // On réinitialise l'erreur globale à chaque tentative

    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'Veuillez indiquer votre nom.'
    if (!emailValid(email)) next.email = 'Adresse e-mail invalide.'
    if (message.trim().length < 10) next.message = 'Votre message est trop court (10 caractères minimum).'

    setErrors(next)
    if (Object.keys(next).length > 0) return

    // --- APPEL À L'API BACKEND ---
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      })

      if (!response.ok) {
        throw new Error("Erreur lors de l'envoi")
      }

      // Succès
      setSent(true)
      setName('')
      setEmail('')
      setMessage('')
    } catch (error) {
      console.error(error)
      setSubmitError("Une erreur est survenue lors de l'envoi. Veuillez réessayer.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="section-y relative">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <span className="eyebrow">Contact</span>
            <h2 className="section-title mt-5">
              Une question ? <span className="text-gradient">Parlons faune.</span>
            </h2>
            <p className="mt-4 max-w-md text-stone-400">
              Partenariat, suggestion de fiche, correction scientifique : notre équipe vous répond sous 48 heures.
            </p>
            <ul className="mt-8 space-y-4 text-sm text-stone-300">
              <li className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-aqua">
                  <Mail size={18} />
                </span>
                animauxlife225@gmail.com
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-aqua">
                  <MapPin size={18} />
                </span>
                Abidjan · Paris · en ligne partout
              </li>
              {/* NEW PHONE ITEM */}
              <li className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-aqua">
                  <Phone size={18} />
                </span>
                <a href="tel:+2250708889072" className="hover:text-aqua transition-colors">
                  +225 07 08 88 90 72
                </a>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="glass-strong relative overflow-hidden rounded-3xl p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center py-10 text-center"
                  >
                    <CheckCircle2 size={48} className="text-forest-300" />
                    <h3 className="mt-4 font-display text-2xl text-white">Message envoyé</h3>
                    <p className="mt-2 text-sm text-stone-400">Merci ! Nous vous répondrons très vite.</p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-6 text-sm text-gold-300 underline-offset-4 hover:underline"
                    >
                      Envoyer un autre message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={submit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-5"
                  >
                    <Field label="Nom" htmlFor="c-name" error={errors.name}>
                      <input
                        id="c-name"
                        className={inputCls}
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Votre nom"
                        disabled={loading}
                      />
                    </Field>
                    <Field label="E-mail" htmlFor="c-email" error={errors.email}>
                      <input
                        id="c-email"
                        type="email"
                        className={inputCls}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="vous@exemple.com"
                        disabled={loading}
                      />
                    </Field>
                    <Field label="Message" htmlFor="c-message" error={errors.message}>
                      <textarea
                        id="c-message"
                        rows={5}
                        className={`${inputCls} resize-none`}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Écrivez votre message…"
                        disabled={loading}
                      />
                    </Field>

                    {/* Affichage de l'erreur réseau si elle existe */}
                    {submitError && (
                      <p className="text-sm text-red-400 text-center">{submitError}</p>
                    )}

                    <MagneticButton
                      type="submit"
                      variant="primary"
                      className="w-full"
                      disabled={loading}
                    >
                      {loading ? (
                        'Envoi en cours...'
                      ) : (
                        <>
                          <Send size={16} /> Envoyer le message
                        </>
                      )}
                    </MagneticButton>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}