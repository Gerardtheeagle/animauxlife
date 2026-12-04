import emailjs from '@emailjs/browser'

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID            as string
const TPL_PAYMENT = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_PAYMENT   as string
const TPL_CONTACT = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_CONTACT   as string | undefined
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY             as string

// ── Chemins exacts des PDF dans /public/pdf/ ─────────────────────────────────
export const PDF_FILES = {
  sauvage:    '/pdf/AnimauxLife_Book_50_animaux.pdf',
  domestique: '/pdf/AnimauxLife_Book_25_animaux.pdf',
}

// ── Mapping plan → liste de PDFs ─────────────────────────────────────────────
export const PLAN_PDF_MAP: Record<string, string[]> = {
  annual:  [PDF_FILES.sauvage],
  monthly: [PDF_FILES.domestique],
  bundle:  [PDF_FILES.sauvage, PDF_FILES.domestique],
}

// ── Libellés ──────────────────────────────────────────────────────────────────
export const PLAN_LABELS: Record<string, string> = {
  annual:  'Sauvage',
  monthly: 'Domestique',
  bundle:  'Pack Intégral',
}

// ── Clé sessionStorage ────────────────────────────────────────────────────────
const SESSION_KEY = 'animauxlife_pending_order'

/** Sauvegarde plan + email avant redirection GeniusPay (portail externe). */
export function savePendingOrder(plan: string, email: string) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ plan, email }))
}

/** Récupère et supprime immédiatement l'ordre en attente. */
export function popPendingOrder(): { plan: string; email: string } | null {
  const raw = sessionStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as { plan: string; email: string }
    sessionStorage.removeItem(SESSION_KEY)
    return data
  } catch {
    return null
  }
}

// ── Envoi email paiement ─────────────────────────────────────────────────────
export async function sendPaymentEmail(params: {
  toEmail: string
  plan: string
}) {
  const { toEmail, plan } = params
  const siteUrl    = window.location.origin
  const pdfs       = PLAN_PDF_MAP[plan] ?? []
  const planLabel  = PLAN_LABELS[plan]  ?? plan
  const downloadUrl = `${siteUrl}/telechargement?plan=${plan}&email=${encodeURIComponent(toEmail)}`

  // Libellés fixes associés à chaque chemin PDF
  const PDF_LABELS: Record<string, string> = {
    [PDF_FILES.sauvage]:    'AnimauxLife Book — 50 Animaux Sauvages',
    [PDF_FILES.domestique]: 'AnimauxLife Book — 25 Animaux Domestiques',
  }

  const pdf1Url   = pdfs[0] ? `${siteUrl}${pdfs[0]}` : ''
  const pdf2Url   = pdfs[1] ? `${siteUrl}${pdfs[1]}` : ''
  const pdf1Label = pdfs[0] ? (PDF_LABELS[pdfs[0]] ?? 'PDF 1') : ''
  const pdf2Label = pdfs[1] ? (PDF_LABELS[pdfs[1]] ?? 'PDF 2') : ''

  const response = await emailjs.send(
    SERVICE_ID,
    TPL_PAYMENT,
    {
      to_email:     toEmail,
      plan_label:   planLabel,
      download_url: downloadUrl,
      pdf_1_url:    pdf1Url,
      pdf_1_label:  pdf1Label,
      pdf_2_url:    pdf2Url,
      pdf_2_label:  pdf2Label,
    },
    PUBLIC_KEY,
  )
  return response
}

// ── Envoi email contact ───────────────────────────────────────────────────────
export async function sendContactEmail(params: {
  name: string
  email: string
  message: string
}) {
  const tpl = TPL_CONTACT ?? TPL_PAYMENT // fallback si template contact non configuré
  const response = await emailjs.send(
    SERVICE_ID,
    tpl,
    {
      from_name:  params.name,
      from_email: params.email,
      message:    params.message,
      reply_to:   params.email,
    },
    PUBLIC_KEY,
  )
  return response
}
