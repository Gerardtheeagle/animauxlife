import { useEffect, useRef, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Crown, Download, Loader2, Mail } from 'lucide-react'
import { Reveal } from '../components/ui/Reveal'
import {
  PLAN_PDF_MAP,
  PLAN_LABELS,
  PDF_FILES,
  popPendingOrder,
  sendPaymentEmail,
} from '../services/emailService'

const PDF_META: Record<string, { label: string }> = {
  [PDF_FILES.sauvage]:    { label: 'AnimauxLife Book — 50 Animaux Sauvages' },
  [PDF_FILES.domestique]: { label: 'AnimauxLife Book — 25 Animaux Domestiques' },
}

export default function DownloadPage() {
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()

  /**
   * Résolution plan + email — 3 sources par ordre de priorité :
   * 1. Query params URL directs (?plan=annual&email=...) — paiement synchrone
   * 2. sessionStorage (savePendingOrder avant redirection GeniusPay)
   *    → couvre le cas où GeniusPay ne transmet pas nos params dans successUrl
   * 3. Rien trouvé → redirection accueil
   */
  const [plan,  setPlan]  = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [ready, setReady] = useState(false)

  const [pdfs,         setPdfs]         = useState<string[]>([])
  const [downloaded,   setDownloaded]   = useState<Set<string>>(new Set())
  const [emailSent,    setEmailSent]    = useState(false)
  const [emailError,   setEmailError]   = useState('')
  const [emailLoading, setEmailLoading] = useState(false)
  const emailTriggered = useRef(false)

  // ── Étape 1 : résoudre plan + email ──────────────────────────────────────
  useEffect(() => {
    const urlPlan  = searchParams.get('plan')  ?? ''
    const urlEmail = searchParams.get('email') ?? ''

    if (urlPlan && urlEmail) {
      // Cas nominal : params présents dans l'URL
      setPlan(urlPlan)
      setEmail(urlEmail)
      setReady(true)
      return
    }

    // Fallback : lire sessionStorage (retour GeniusPay sans nos params)
    const pending = popPendingOrder()
    if (pending?.plan && pending?.email) {
      setPlan(pending.plan)
      setEmail(pending.email)
      setReady(true)
      return
    }

    // Cas urlPlan présent mais pas email (GeniusPay transmet plan via metadata ?)
    if (urlPlan) {
      setPlan(urlPlan)
      setReady(true)
      return
    }

    // Rien — rediriger
    navigate('/', { replace: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Étape 2 : calculer PDFs et envoyer l'email ───────────────────────────
  useEffect(() => {
    if (!ready || !plan) return

    const pdfList = PLAN_PDF_MAP[plan]
    if (!pdfList) {
      navigate('/', { replace: true })
      return
    }
    setPdfs(pdfList)

    if (!email || emailTriggered.current) return
    emailTriggered.current = true
    setEmailLoading(true)

    sendPaymentEmail({ toEmail: email, plan })
      .then(() => setEmailSent(true))
      .catch((err) => {
        console.error('EmailJS error:', err)
        setEmailError(
          "L'e-mail n'a pas pu être envoyé. Téléchargez vos PDF directement ci-dessous.",
        )
      })
      .finally(() => setEmailLoading(false))
  }, [ready, plan, email, navigate])

  // Spinner de résolution
  if (!ready || !pdfs.length) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 size={32} className="animate-spin text-gold-400" />
      </div>
    )
  }

  return (
    <div className="relative min-h-screen pb-24 pt-32">
      {/* Halo de fond */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 10%, rgba(217,184,74,0.12), transparent 60%)',
        }}
      />

      <div className="container-x relative max-w-2xl">

        {/* ── Succès ─────────────────────────────────────────────── */}
        <Reveal className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-forest-500/20 text-forest-300 shadow-[0_0_60px_rgba(79,182,122,0.3)]"
          >
            <CheckCircle2 size={48} />
          </motion.div>

          <h1 className="mt-8 font-display text-4xl font-semibold text-white sm:text-5xl">
            Paiement confirmé !
          </h1>
          <p className="mt-4 text-stone-400">
            Merci pour votre achat du plan{' '}
            <span className="font-semibold text-gold-300">
              {PLAN_LABELS[plan] ?? plan}
            </span>.
          </p>

          {/* Statut email */}
          {email && (
            <div className="mt-5 flex items-center justify-center">
              {emailLoading ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-stone-400">
                  <Loader2 size={14} className="animate-spin" /> Envoi de l'e-mail…
                </span>
              ) : emailSent ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-forest-400/30 bg-forest-400/10 px-5 py-2 text-sm text-forest-300">
                  <Mail size={14} /> E-mail envoyé à <strong className="ml-1">{email}</strong>
                </span>
              ) : emailError ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-5 py-2 text-sm text-gold-300">
                  <Mail size={14} /> {emailError}
                </span>
              ) : null}
            </div>
          )}
        </Reveal>

        {/* ── Téléchargements ────────────────────────────────────── */}
        <div className="mt-14 space-y-4">
          {pdfs.map((pdfPath, i) => {
            const meta = PDF_META[pdfPath]
            const done = downloaded.has(pdfPath)
            return (
              <motion.div
                key={pdfPath}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className={`flex items-center justify-between gap-4 rounded-2xl border p-5 transition ${
                  done
                    ? 'border-forest-400/30 bg-forest-500/10'
                    : 'border-gold-400/30 bg-gold-400/[0.06]'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      done ? 'bg-forest-500/20 text-forest-300' : 'bg-gold-400/15 text-gold-300'
                    }`}
                  >
                    {done ? <CheckCircle2 size={22} /> : <Crown size={22} />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {meta?.label ?? pdfPath}
                    </p>
                    <p className="text-xs text-stone-500">PDF · Téléchargement direct</p>
                  </div>
                </div>

                <a
                  href={pdfPath}
                  download
                  onClick={() =>
                    setDownloaded((prev) => new Set([...prev, pdfPath]))
                  }
                  className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    done
                      ? 'bg-forest-500/20 text-forest-300 hover:bg-forest-500/30'
                      : 'bg-gradient-to-r from-gold-300 to-gold-500 text-mineral-950 shadow-gold hover:brightness-110 active:scale-95'
                  }`}
                >
                  <Download size={15} />
                  {done ? 'Téléchargé ✓' : 'Télécharger'}
                </a>
              </motion.div>
            )
          })}
        </div>

        {/* ── Réassurance ────────────────────────────────────────── */}
        <Reveal
          delay={0.4}
          className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 text-center text-sm text-stone-400"
        >
          Ces liens sont <strong className="text-white">permanents</strong> — conservez cette page dans vos favoris.
          {email && (
            <>
              {' '}Un lien a aussi été envoyé à{' '}
              <span className="text-gold-300">{email}</span>.
            </>
          )}
        </Reveal>

        <Reveal delay={0.5} className="mt-8 text-center">
          <button
            onClick={() => navigate('/')}
            className="glass inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-stone-300 transition hover:text-white"
          >
            <ArrowLeft size={16} /> Retour à l'accueil
          </button>
        </Reveal>
      </div>
    </div>
  )
}
