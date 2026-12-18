// src/services/emailService.ts
import emailjs from '@emailjs/browser'
import {
  PDF_FILES,
  PLAN_PDF_MAP,
  PLAN_LABELS,
} from '../lib/emailConfig'

// Exports des ressources PDF et forfaits utilisés par le site.
export { PDF_FILES, PLAN_PDF_MAP, PLAN_LABELS }

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID            as string
const TPL_PAYMENT = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_PAYMENT   as string | undefined
const TPL_CONTACT = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_CONTACT   as string | undefined
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY             as string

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