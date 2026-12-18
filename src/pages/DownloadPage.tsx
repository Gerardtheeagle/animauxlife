import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Crown, Download, Loader2, Mail, RefreshCw, ShieldCheck } from 'lucide-react'
import { Reveal } from '../components/ui/Reveal'
import { PLAN_PDF_MAP, PLAN_LABELS, PDF_FILES } from '../lib/emailConfig'
import { clearPendingOrder, fetchPaymentStatus, getPendingOrder } from '../services/paymentService'
import type { PaymentStatusResponse } from '../services/paymentService'

const PDF_META: Record<string, { label: string }> = {
  [PDF_FILES.sauvage]: { label: 'AnimauxLife Book — 50 Animaux Sauvages' },
  [PDF_FILES.domestique]: { label: 'AnimauxLife Book — 25 Animaux Domestiques' },
}

const FINAL_FAILURES = new Set(['failed', 'expired', 'cancelled', 'refunded'])

export default function DownloadPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [reference, setReference] = useState('')
  const [payment, setPayment] = useState<PaymentStatusResponse | null>(null)
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [refreshCount, setRefreshCount] = useState(0)
  const [downloaded, setDownloaded] = useState<Set<string>>(new Set())

  useEffect(() => {
    const queryReference = searchParams.get('reference') || ''
    const pendingOrder = getPendingOrder()
    setReference(queryReference || pendingOrder?.reference || '')
  }, [searchParams])

  useEffect(() => {
    if (!reference) return

    let cancelled = false
    let timeout: ReturnType<typeof setTimeout> | undefined
    let attempts = 0

    const checkPayment = async () => {
      if (cancelled) return
      setChecking(true)

      try {
        const result = await fetchPaymentStatus(reference)
        if (cancelled) return
        setPayment(result)
        setError('')

        if (result.status === 'completed') {
          clearPendingOrder(reference)
          if (result.emailStatus === 'sent' || result.emailStatus === 'failed') {
            setChecking(false)
            return
          }
        }
        if (FINAL_FAILURES.has(result.status)) {
          setChecking(false)
          return
        }
      } catch (verificationError) {
        if (cancelled) return
        setError(
          verificationError instanceof Error
            ? verificationError.message
            : 'La vérification du paiement est momentanément indisponible.',
        )
      } finally {
        if (!cancelled) setChecking(false)
      }

      attempts += 1
      const delay = attempts < 12 ? 5000 : attempts < 30 ? 15000 : 60000
      timeout = setTimeout(checkPayment, delay)
    }

    void checkPayment()
    return () => {
      cancelled = true
      if (timeout) clearTimeout(timeout)
    }
  }, [reference, refreshCount])

  const retry = () => {
    setError('')
    setPayment(null)
    setRefreshCount((count) => count + 1)
  }

  if (!reference) {
    return (
      <div className="relative min-h-screen pb-24 pt-32">
        <div className="container-x relative mx-auto max-w-2xl text-center">
          <ShieldCheck className="mx-auto text-gold-300" size={42} />
          <h1 className="mt-6 font-display text-3xl font-semibold text-white">Référence de paiement introuvable</h1>
          <p className="mt-3 text-stone-400">
            Pour protéger vos PDF, nous devons vérifier la référence de votre transaction GeniusPay. Consultez le lien reçu par e-mail ou retournez sur les forfaits.
          </p>
          <button onClick={() => navigate('/premium')} className="glass mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-stone-200">
            <ArrowLeft size={16} /> Voir les forfaits
          </button>
        </div>
      </div>
    )
  }

  const isCompleted = payment?.status === 'completed'
  const isFailed = payment ? FINAL_FAILURES.has(payment.status) : false
  const pdfs = isCompleted && payment ? (PLAN_PDF_MAP[payment.plan] || []) : []

  return (
    <div className="relative min-h-screen pb-24 pt-32">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-0"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 10%, rgba(217,184,74,0.12), transparent 60%)' }}
      />

      <div className="container-x relative mx-auto max-w-2xl">
        {!payment && (
          <Reveal className="py-16 text-center">
            <Loader2 size={38} className="mx-auto animate-spin text-gold-400" />
            <h1 className="mt-6 font-display text-3xl font-semibold text-white">Vérification du paiement</h1>
            <p className="mt-3 text-sm text-stone-400">Nous vérifions directement auprès de GeniusPay. Ne relancez pas un deuxième paiement.</p>
            {error && <p className="mt-5 text-sm text-amber-300">{error}</p>}
          </Reveal>
        )}

        {payment && !isCompleted && !isFailed && (
          <Reveal className="py-12 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10 text-gold-300">
              <Loader2 size={36} className="animate-spin" />
            </div>
            <h1 className="mt-7 font-display text-3xl font-semibold text-white">Paiement en cours de confirmation</h1>
            <p className="mt-3 text-stone-400">
              GeniusPay indique que la transaction n’est pas encore terminée. Vos PDF seront débloqués dès que le statut passera à <strong className="text-gold-300">completed</strong>.
            </p>
            <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-stone-400">
              Référence : <strong className="text-stone-200">{payment.reference}</strong>
            </div>
            {error && <p className="mt-4 text-sm text-amber-300">{error}</p>}
            <p className="mt-5 text-xs text-stone-500">{checking ? 'Vérification en cours…' : 'Cette page vérifie automatiquement le statut.'}</p>
            <button onClick={retry} className="glass mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm text-stone-200">
              <RefreshCw size={15} /> Vérifier maintenant
            </button>
          </Reveal>
        )}

        {isFailed && (
          <Reveal className="py-12 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-red-400/30 bg-red-400/10 text-red-300">
              <ShieldCheck size={36} />
            </div>
            <h1 className="mt-7 font-display text-3xl font-semibold text-white">Paiement non confirmé</h1>
            <p className="mt-3 text-stone-400">GeniusPay indique le statut « {payment?.status} ». Aucun téléchargement n’a été débloqué pour cette transaction.</p>
            <button onClick={() => navigate('/premium')} className="glass mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-stone-200">
              <ArrowLeft size={16} /> Retour aux forfaits
            </button>
          </Reveal>
        )}

        {isCompleted && payment && (
          <>
            <Reveal className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-forest-500/20 text-forest-300 shadow-[0_0_60px_rgba(79,182,122,0.3)]"
              >
                <CheckCircle2 size={48} />
              </motion.div>
              <h1 className="mt-8 font-display text-4xl font-semibold text-white sm:text-5xl">Paiement confirmé !</h1>
              <p className="mt-4 text-stone-400">
                Merci pour votre achat du plan <span className="font-semibold text-gold-300">{PLAN_LABELS[payment.plan] ?? payment.plan}</span>.
              </p>
              <div className="mt-5 flex flex-col items-center gap-2">
                {payment.emailStatus === 'sent' ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-forest-400/30 bg-forest-400/10 px-5 py-2 text-sm text-forest-300">
                    <Mail size={14} /> E-mail envoyé à <strong>{payment.email}</strong>
                  </span>
                ) : payment.emailStatus === 'failed' ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-5 py-2 text-sm text-amber-200">
                    <Mail size={14} /> Paiement confirmé ; l’envoi de l’e-mail doit être relancé par le support.
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm text-stone-400">
                    <Loader2 size={14} className="animate-spin" /> Préparation de votre e-mail…
                  </span>
                )}
                <p className="text-[11px] text-stone-500">Référence : {payment.reference}</p>
              </div>
            </Reveal>

            <div className="mt-14 space-y-4">
              {pdfs.map((pdfPath, index) => {
                const meta = PDF_META[pdfPath]
                const done = downloaded.has(pdfPath)
                return (
                  <motion.div
                    key={pdfPath}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex items-center justify-between gap-4 rounded-2xl border p-5 transition ${done ? 'border-forest-400/30 bg-forest-500/10' : 'border-gold-400/30 bg-gold-400/[0.06]'}`}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${done ? 'bg-forest-500/20 text-forest-300' : 'bg-gold-400/15 text-gold-300'}`}>
                        {done ? <CheckCircle2 size={22} /> : <Crown size={22} />}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{meta?.label ?? pdfPath}</p>
                        <p className="text-xs text-stone-500">PDF · Téléchargement direct</p>
                      </div>
                    </div>
                    <a
                      href={pdfPath}
                      download
                      onClick={() => setDownloaded((previous) => new Set([...previous, pdfPath]))}
                      className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${done ? 'bg-forest-500/20 text-forest-300 hover:bg-forest-500/30' : 'bg-gradient-to-r from-gold-300 to-gold-500 text-mineral-950 shadow-gold hover:brightness-110 active:scale-95'}`}
                    >
                      <Download size={15} /> {done ? 'Téléchargé ✓' : 'Télécharger'}
                    </a>
                  </motion.div>
                )
              })}
            </div>

            <Reveal delay={0.4} className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 text-center text-sm text-stone-400">
              Votre achat a été confirmé par GeniusPay.{' '}
              {payment.emailStatus === 'sent' ? (
                <>Un lien de téléchargement a également été envoyé à <strong className="text-gold-300">{payment.email}</strong>.</>
              ) : payment.emailStatus === 'failed' ? (
                <>L’envoi automatique à <strong className="text-gold-300">{payment.email}</strong> a échoué ; les téléchargements restent disponibles ici. Rechargez cette page pour relancer l’envoi.</>
              ) : (
                <>L’e-mail de livraison est en cours de traitement pour <strong className="text-gold-300">{payment.email}</strong>.</>
              )}
            </Reveal>
            <Reveal delay={0.5} className="mt-8 text-center">
              <button onClick={() => navigate('/')} className="glass inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-stone-300 transition hover:text-white">
                <ArrowLeft size={16} /> Retour à l’accueil
              </button>
            </Reveal>
          </>
        )}
      </div>
    </div>
  )
}
