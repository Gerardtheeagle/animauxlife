import { getGeniusPayPayment, getSiteUrl, validateAnimauxLifePayment } from '../serverless/lib/geniuspay.js'
import { sendPaymentEmailOnce } from '../serverless/lib/fulfillment.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ message: 'Méthode non autorisée.' })
  }

  res.setHeader('Cache-Control', 'no-store, max-age=0')

  try {
    const reference = String(req.query?.reference || '')
    if (!reference) return res.status(400).json({ message: 'Référence de paiement manquante.' })

    const paymentData = await getGeniusPayPayment(reference)
    const order = validateAnimauxLifePayment(paymentData, reference)
    let emailStatus = 'pending'

    if (order.status === 'completed') {
      try {
        const fulfillment = await sendPaymentEmailOnce(order, getSiteUrl(req))
        emailStatus = fulfillment.emailStatus
      } catch (emailError) {
        console.error('Paiement confirmé, mais envoi e-mail en échec :', emailError)
        emailStatus = 'failed'
      }
    }

    return res.status(200).json({
      success: true,
      reference: order.reference,
      status: order.status,
      plan: order.plan,
      planLabel: order.planLabel,
      email: order.email,
      emailStatus,
    })
  } catch (error) {
    console.error('Vérification du paiement :', error)
    return res.status(error.statusCode || 502).json({
      message: error.message || 'Impossible de vérifier le paiement auprès de GeniusPay.',
    })
  }
}
