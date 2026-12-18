import { createHmac, timingSafeEqual } from 'node:crypto'
import { getGeniusPayPayment, getSiteUrl, validateAnimauxLifePayment } from '../../serverless/lib/geniuspay.js'
import { sendPaymentEmailOnce } from '../../serverless/lib/fulfillment.js'

export const config = {
  api: { bodyParser: false },
}

async function readRawBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  return Buffer.concat(chunks).toString('utf8')
}

function isValidSignature(rawBody, timestamp, receivedSignature, secret) {
  const timestampNumber = Number(timestamp)
  if (!Number.isInteger(timestampNumber) || Math.abs(Math.floor(Date.now() / 1000) - timestampNumber) > 300) {
    return false
  }

  const expected = createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`, 'utf8')
    .digest('hex')
  const provided = String(receivedSignature || '').replace(/^sha256=/i, '').trim()

  if (!/^[a-f0-9]{64}$/i.test(provided)) return false
  const expectedBuffer = Buffer.from(expected, 'hex')
  const providedBuffer = Buffer.from(provided, 'hex')
  return expectedBuffer.length === providedBuffer.length && timingSafeEqual(expectedBuffer, providedBuffer)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const secret = process.env.GENIUSPAY_WEBHOOK_SECRET
  if (!secret) {
    console.error('GENIUSPAY_WEBHOOK_SECRET absent des variables Vercel.')
    return res.status(500).json({ error: 'Webhook non configuré.' })
  }

  try {
    const rawBody = await readRawBody(req)
    const timestamp = req.headers['x-webhook-timestamp']
    const signature = req.headers['x-webhook-signature']

    if (!isValidSignature(rawBody, timestamp, signature, secret)) {
      return res.status(401).json({ error: 'Signature webhook invalide ou horodatage expiré.' })
    }

    let event
    try {
      event = JSON.parse(rawBody)
    } catch {
      return res.status(400).json({ error: 'Payload JSON invalide.' })
    }

    const headerEvent = req.headers['x-webhook-event']
    if (headerEvent && String(headerEvent) !== String(event.event)) {
      return res.status(400).json({ error: 'Le type d’événement ne correspond pas au payload.' })
    }

    if (event.event !== 'payment.success') {
      console.log(`Webhook GeniusPay reçu : ${event.event || 'événement inconnu'}`)
      return res.status(200).json({ received: true, ignored: true })
    }

    const reference = event.data?.reference
    if (!reference) return res.status(400).json({ error: 'Référence de transaction absente.' })

    // Le webhook est une notification, pas la preuve unique : on relit la transaction
    // depuis l'API authentifiée GeniusPay avant de livrer le produit numérique.
    const providerPayment = await getGeniusPayPayment(reference)
    const order = validateAnimauxLifePayment(providerPayment, reference)
    if (order.status !== 'completed') {
      console.warn(`Transaction ${reference} toujours au statut ${order.status}.`)
      return res.status(503).json({ received: false, message: 'Transaction non encore confirmée.' })
    }

    const result = await sendPaymentEmailOnce(order, getSiteUrl(req))
    console.log(`Commande ${reference} confirmée ; e-mail : ${result.emailStatus}.`)
    return res.status(200).json({ received: true, emailStatus: result.emailStatus })
  } catch (error) {
    console.error('Traitement webhook GeniusPay :', error)
    // Réponse non-2xx afin que GeniusPay puisse retenter la notification.
    return res.status(500).json({ error: error.message || 'Erreur de traitement webhook.' })
  }
}
