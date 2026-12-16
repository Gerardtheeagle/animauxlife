// src/services/emailService.ts
import emailjs from '@emailjs/browser'
import {
  PDF_FILES,
  PLAN_PDF_MAP,
  PLAN_LABELS,
  buildPaymentTemplateParams,
} from '../lib/emailConfig'

// Ré-exports pour compatibilité avec le reste du code (DownloadPage, etc.)
export { PDF_FILES, PLAN_PDF_MAP, PLAN_LABELS }

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID            as string
const TPL_PAYMENT = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_PAYMENT   as string
const TPL_CONTACT = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_CONTACT   as string | undefined
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY             as string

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
  const templateParams = buildPaymentTemplateParams({
    toEmail: params.toEmail,
    plan:    params.plan,
    siteUrl: window.location.origin,
  })

  const response = await emailjs.send(
    SERVICE_ID,
    TPL_PAYMENT,
    templateParams,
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