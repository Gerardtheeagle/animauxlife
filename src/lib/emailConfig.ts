// src/lib/emailConfig.ts

export const PDF_FILES = {
  sauvage:    '/pdf/AnimauxLife_Book_50_animaux.pdf',
  domestique: '/pdf/AnimauxLife_Book_25_animaux.pdf',
} as const

export const PLAN_PDF_MAP: Record<string, string[]> = {
  annual:  [PDF_FILES.sauvage],
  monthly: [PDF_FILES.domestique],
  bundle:  [PDF_FILES.sauvage, PDF_FILES.domestique],
}

export const PLAN_LABELS: Record<string, string> = {
  annual:  'Sauvage',
  monthly: 'Domestique',
  bundle:  'Pack Intégral',
}

export const PDF_LABELS: Record<string, string> = {
  [PDF_FILES.sauvage]:    'AnimauxLife Book — 50 Animaux Sauvages',
  [PDF_FILES.domestique]: 'AnimauxLife Book — 25 Animaux Domestiques',
}

/**
 * Construit les paramètres du template EmailJS pour un paiement.
 * Fonction pure : `siteUrl` est passé en argument pour être utilisable
 * côté client (window.location.origin) et côté serveur (variable d'env).
 */
export function buildPaymentTemplateParams(params: {
  toEmail: string
  plan: string
  siteUrl: string
}) {
  const { toEmail, plan, siteUrl } = params
  const pdfs      = PLAN_PDF_MAP[plan] ?? []
  const planLabel = PLAN_LABELS[plan]  ?? plan
  const downloadUrl = `${siteUrl}/telechargement?plan=${plan}&email=${encodeURIComponent(toEmail)}`

  const pdf1Url   = pdfs[0] ? `${siteUrl}${pdfs[0]}` : ''
  const pdf2Url   = pdfs[1] ? `${siteUrl}${pdfs[1]}` : ''
  const pdf1Label = pdfs[0] ? (PDF_LABELS[pdfs[0]] ?? 'PDF 1') : ''
  const pdf2Label = pdfs[1] ? (PDF_LABELS[pdfs[1]] ?? 'PDF 2') : ''

  return {
    to_email:     toEmail,
    plan_label:   planLabel,
    download_url: downloadUrl,
    pdf_1_url:    pdf1Url,
    pdf_1_label:  pdf1Label,
    pdf_2_url:    pdf2Url,
    pdf_2_label:  pdf2Label,
  }
}