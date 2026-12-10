import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react'
import HCaptchaLib from '@hcaptcha/react-hcaptcha'
import { Field, inputCls } from './ui/Field'
import { MagneticButton } from './ui/MagneticButton'
import { Reveal } from './ui/Reveal'
import { HCaptcha } from './ui/HCaptcha'
import { sendContactEmail } from '../services/emailService'

type Errors = Partial<Record<'name' | 'email' | 'message' | 'captcha', string>>

const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

export function Contact() {
  const [name,    setName]    = useState('')
  const [email,   setEmail]   = useState('')
  const [message, setMessage] = useState('')
  const [errors,  setErrors]  = useState<Errors>({})
  const [sent,    setSent]    = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const captchaRef = useRef<HCaptchaLib>(null)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError('')

    const next: Errors = {}
    if (name.trim().length < 2)        next.name    = 'Veuillez indiquer votre nom.'
    if (!emailValid(email))            next.email   = 'Adresse e-mail invalide.'
    if (message.trim().length < 10)    next.message = 'Votre message est trop court (10 caractères min.).'
    if (!captchaToken)                 next.captcha = 'Veuillez valider le captcha.'

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    try {
      await sendContactEmail({ name, email, message })
      setSent(true)
      setName(''); setEmail(''); setMessage('')
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } catch {
      setSubmitError("Une erreur est survenue lors de l'envoi. Veuillez réessayer.")
      captchaRef.current?.resetCaptcha()
      setCaptchaToken(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="section-y relative">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">

          {/* Infos gauche */}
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
              <li className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-aqua">
                  <Phone size={18} />
                </span>
                <a href="tel:+2250708889072" className="transition hover:text-aqua">
                  +225 07 08 88 90 72
                </a>
              </li>
            </ul>
          </Reveal>

          {/* Formulaire droite */}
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
                      <input id="c-name" className={inputCls} autoComplete="name"
                        value={name} onChange={(e) => setName(e.target.value)}
                        placeholder="Votre nom" disabled={loading} />
                    </Field>

                    <Field label="E-mail" htmlFor="c-email" error={errors.email}>
                      <input id="c-email" type="email" className={inputCls} autoComplete="email"
                        value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="vous@exemple.com" disabled={loading} />
                    </Field>

                    <Field label="Message" htmlFor="c-message" error={errors.message}>
                      <textarea id="c-message" rows={5} className={`${inputCls} resize-none`}
                        value={message} onChange={(e) => setMessage(e.target.value)}
                        placeholder="Écrivez votre message…" disabled={loading} />
                    </Field>

                    {/* hCaptcha */}
                    <div className="flex flex-col gap-1">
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

                    {submitError && (
                      <p className="text-center text-sm text-red-400">{submitError}</p>
                    )}

                    <MagneticButton type="submit" variant="primary" className="w-full" disabled={loading}>
                      {loading ? 'Envoi en cours…' : <><Send size={16} /> Envoyer le message</>}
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
