import { randomUUID } from 'node:crypto'
import { geniusPayRequest, getSiteUrl, PLAN_PRICES, PAYMENT_METHODS } from '../serverless/lib/geniuspay.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ message: 'Méthode non autorisée.' })
  }

  try {
    const { plan, currency, method, email, phone, country } = req.body || {}
    const selectedCurrency = String(currency || '').toUpperCase()
    const selectedMethod = String(method || '')

    if (!Object.prototype.hasOwnProperty.call(PLAN_PRICES, plan)) {
      return res.status(400).json({ message: 'Forfait invalide.' })
    }
    if (!EMAIL_RE.test(String(email || ''))) {
      return res.status(400).json({ message: 'Adresse e-mail invalide.' })
    }
    if (!['EUR', 'USD', 'XOF'].includes(selectedCurrency)) {
      return res.status(400).json({ message: 'Cette devise n’est pas prise en charge par GeniusPay. Choisissez EUR, USD ou XOF.' })
    }
    if (!Object.prototype.hasOwnProperty.call(PAYMENT_METHODS, selectedMethod)) {
      return res.status(400).json({ message: 'Moyen de paiement invalide.' })
    }
    if (selectedMethod !== 'card' && selectedCurrency !== 'XOF') {
      return res.status(400).json({ message: 'Wave et Orange Money doivent être réglés en XOF. Sélectionnez le franc CFA (XOF) ou choisissez la carte bancaire.' })
    }
    if (selectedMethod !== 'card' && (!phone || String(phone).replace(/\D/g, '').length < 8)) {
      return res.status(400).json({ message: 'Un numéro de téléphone valide est requis pour le paiement mobile.' })
    }
    const selectedCountry = String(country || '').toUpperCase()
    if (selectedMethod === 'wave' && selectedCountry !== 'CI') {
      return res.status(400).json({ message: 'Wave est disponible uniquement avec un numéro de Côte d’Ivoire (+225).' })
    }
    if (selectedMethod === 'orange' && !['CI', 'SN', 'ML', 'BF'].includes(selectedCountry)) {
      return res.status(400).json({ message: 'Orange Money n’est pas proposé pour ce pays dans cette intégration. Choisissez Côte d’Ivoire, Sénégal, Mali ou Burkina Faso.' })
    }

    const amount = PLAN_PRICES[plan][selectedCurrency]
    if (selectedCurrency === 'XOF' && (!Number.isInteger(amount) || amount < 200)) {
      return res.status(400).json({ message: 'Le montant XOF doit être un entier supérieur ou égal à 200.' })
    }

    const orderId = randomUUID()
    const siteUrl = getSiteUrl(req)
    const customer = { email: String(email).trim() }
    if (phone) {
      customer.name = 'Client AnimauxLife'
      customer.phone = String(phone).trim()
      if (country) customer.country = String(country).toUpperCase()
    }

    const createResponse = await geniusPayRequest('/payments', {
      method: 'POST',
      body: JSON.stringify({
        amount,
        currency: selectedCurrency,
        payment_method: PAYMENT_METHODS[selectedMethod],
        description: `AnimauxLife — ${plan}`,
        customer,
        success_url: `${siteUrl}/telechargement`,
        error_url: `${siteUrl}/telechargement`,
        metadata: {
          app: 'animauxlife',
          order_id: orderId,
          plan,
          email: String(email).trim(),
          currency: selectedCurrency,
          expected_amount: amount,
          product: 'AnimauxLife Premium',
        },
      }),
    })

    const payment = createResponse?.data
    const paymentUrl = payment?.payment_url || payment?.checkout_url
    if (!createResponse?.success || !payment?.reference || !paymentUrl) {
      console.error('Réponse inattendue de GeniusPay :', createResponse)
      return res.status(502).json({ message: 'GeniusPay n’a pas retourné de lien de paiement valide.' })
    }

    return res.status(200).json({
      success: true,
      reference: payment.reference,
      paymentUrl,
      status: payment.status || 'pending',
      orderId,
    })
  } catch (error) {
    console.error('Création paiement AnimauxLife :', error)
    return res.status(error.statusCode || 502).json({
      message: error.message || 'Impossible de créer le paiement GeniusPay.',
    })
  }
}
