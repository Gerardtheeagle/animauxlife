// // api/webhooks/geniuspay.ts
// import { parseWebhookEvent } from 'geniuspay-react/server'
// import { buildPaymentTemplateParams } from '../../src/lib/emailConfig'

// // Déclaration manuelle des variables Node (évite l'erreur TS "Cannot find name 'process'")
// declare const process: {
//   env: {
//     GENIUSPAY_WEBHOOK_SECRET?: string
//     VITE_EMAILJS_SERVICE_ID?: string
//     VITE_EMAILJS_TEMPLATE_ID_PAYMENT?: string
//     VITE_EMAILJS_PUBLIC_KEY?: string
//     VITE_SITE_URL?: string
//   }
// }

// // ⚠️ CRUCIAL : désactive le parsing automatique du body par Vercel
// // pour pouvoir vérifier la signature cryptographique sur les octets bruts.
// export const config = {
//   api: {
//     bodyParser: false,
//   },
// }

// export default async function handler(req: any, res: any) {
//   if (req.method !== 'POST') {
//     return res.status(405).json({ error: 'Method Not Allowed' })
//   }

//   const secret = process.env.GENIUSPAY_WEBHOOK_SECRET
//   if (!secret) {
//     console.error('GENIUSPAY_WEBHOOK_SECRET is not configured')
//     return res.status(500).json({ error: 'Webhook configuration error' })
//   }

//   // Lecture du body brut (puisque bodyParser est désactivé)
//   const rawBody = await new Promise<string>((resolve, reject) => {
//     let data = ''
//     req.on('data', (chunk: any) => { data += chunk })
//     req.on('end', () => resolve(data))
//     req.on('error', reject)
//   })

//   const signature = req.headers['x-webhook-signature'] || ''
//   const timestamp = req.headers['x-webhook-timestamp'] || ''

//   let event
//   try {
//     event = await parseWebhookEvent(
//       rawBody,
//       { 'x-webhook-signature': signature, 'x-webhook-timestamp': timestamp },
//       secret,
//     )
//   } catch (error) {
//     console.error('Signature webhook invalide:', error)
//     return res.status(401).json({ error: 'Unauthorized' })
//   }

//   // ── Traitement de l'événement ─────────────────────────────────────────────
//   if (event.event === 'payment.success') {
//     const { metadata } = event.data
//     const email = metadata?.email as string | undefined
//     const plan  = metadata?.plan  as string | undefined

//     console.log(`✅ Paiement réussi — ref=${event.data.reference} plan=${plan} email=${email}`)

//     if (email && plan) {
//       const siteUrl = process.env.VITE_SITE_URL || 'https://animauxlife.vercel.app'
//       const templateParams = buildPaymentTemplateParams({
//         toEmail: email,
//         plan,
//         siteUrl,
//       })

//       try {
//         const emailResponse = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({
//             service_id:  process.env.VITE_EMAILJS_SERVICE_ID,
//             template_id: process.env.VITE_EMAILJS_TEMPLATE_ID_PAYMENT,
//             user_id:     process.env.VITE_EMAILJS_PUBLIC_KEY,
//             template_params: templateParams,
//           }),
//         })

//         if (!emailResponse.ok) {
//           console.error('Erreur EmailJS:', await emailResponse.text())
//         } else {
//           console.log('📧 E-mail envoyé avec succès à', email)
//         }
//       } catch (err) {
//         console.error("Erreur lors de l'envoi de l'e-mail:", err)
//       }
//     }
//   } else if (event.event === 'payment.failed') {
//     console.log(`❌ Paiement échoué — ref=${event.data.reference}`)
//   }

//   return res.status(200).json({ received: true })
// }
// api/webhooks/geniuspay.ts
import { parseWebhookEvent } from 'geniuspay-react/server'
import { buildPaymentTemplateParams } from '../../src/lib/emailConfig'

declare const process: {
  env: {
    GENIUSPAY_WEBHOOK_SECRET?: string
    VITE_EMAILJS_SERVICE_ID?: string
    VITE_EMAILJS_TEMPLATE_ID_PAYMENT?: string
    VITE_EMAILJS_PUBLIC_KEY?: string
    VITE_SITE_URL?: string
  }
}

export const config = {
  api: { bodyParser: false },
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const secret = process.env.GENIUSPAY_WEBHOOK_SECRET
  if (!secret) {
    return res.status(500).json({ error: 'Webhook configuration error' })
  }

  const rawBody = await new Promise<string>((resolve, reject) => {
    let data = ''
    req.on('data', (chunk: any) => { data += chunk })
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })

  const signature = req.headers['x-webhook-signature'] || ''
  const timestamp = req.headers['x-webhook-timestamp'] || ''

  let event
  try {
    event = await parseWebhookEvent(
      rawBody,
      { 'x-webhook-signature': signature, 'x-webhook-timestamp': timestamp },
      secret,
    )
  } catch (error) {
    console.error('Signature webhook invalide:', error)
    return res.status(401).json({ error: 'Unauthorized' })
  }

  // 🔍 DEBUG : Afficher tout le payload pour comprendre la structure
  console.log('📦 Webhook payload complet:', JSON.stringify(event, null, 2))

  if (event.event === 'payment.success') {
    const metadata = event.data?.metadata as Record<string, string> | undefined
    const email = metadata?.email
    const plan = metadata?.plan

    console.log(`✅ Paiement réussi — ref=${event.data.reference} plan=${plan} email=${email}`)

    if (!email || !plan) {
      console.error('❌ Métadonnées manquantes:', { email, plan, metadata })
      return res.status(200).json({ received: true, warning: 'metadata missing' })
    }

    const siteUrl = process.env.VITE_SITE_URL || 'https://animauxlife.vercel.app'
    const templateParams = buildPaymentTemplateParams({
      toEmail: email,
      plan,
      siteUrl,
    })

    try {
      const emailResponse = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: process.env.VITE_EMAILJS_SERVICE_ID,
          template_id: process.env.VITE_EMAILJS_TEMPLATE_ID_PAYMENT,
          user_id: process.env.VITE_EMAILJS_PUBLIC_KEY,
          template_params: templateParams,
        }),
      })

      if (!emailResponse.ok) {
        console.error('❌ Erreur EmailJS:', await emailResponse.text())
      } else {
        console.log('📧 E-mail envoyé avec succès à', email)
      }
    } catch (err) {
      console.error("❌ Erreur lors de l'envoi de l'e-mail:", err)
    }
  } else if (event.event === 'payment.failed') {
    console.log(`❌ Paiement échoué — ref=${event.data.reference}`)
  }

  return res.status(200).json({ received: true })
}