const PLAN_PRICES = {
  monthly: { EUR: 1.10, USD: 6.49, XOF: 3900 },
  annual:  { EUR: 12.99, USD: 13.99, XOF: 8500 },
  bundle:  { EUR: 15.00, USD: 16.00, XOF: 9800 },
}

const PLAN_LABELS = {
  monthly: 'Domestique',
  annual: 'Sauvage',
  bundle: 'Pack Intégral',
}

const PAYMENT_METHODS = {
  card: 'card',
  wave: 'wave',
  orange: 'orange_money',
}

export { PLAN_PRICES, PLAN_LABELS, PAYMENT_METHODS }

export function getSiteUrl(req) {
  const configured = process.env.SITE_URL || process.env.VITE_SITE_URL
  if (configured) return configured.replace(/\/$/, '')

  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host
  const proto = req?.headers?.['x-forwarded-proto'] || 'https'
  if (host) return `${proto}://${host}`.replace(/\/$/, '')
  return 'https://animauxlife.vercel.app'
}

function getApiCredentials() {
  const apiKey = process.env.GENIUSPAY_API_KEY || process.env.GENIUSPAY_PUBLIC_KEY
  const apiSecret = process.env.GENIUSPAY_API_SECRET
  if (!apiKey || !apiSecret) {
    const error = new Error('Les clés API GeniusPay ne sont pas configurées côté serveur.')
    error.statusCode = 500
    throw error
  }
  return { apiKey, apiSecret }
}

export async function geniusPayRequest(path, options = {}) {
  const { apiKey, apiSecret } = getApiCredentials()
  const response = await fetch(`https://geniuspay.ci/api/v1/merchant${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
      'X-API-Secret': apiSecret,
      ...(options.headers || {}),
    },
  })

  const raw = await response.text()
  let payload
  try {
    payload = raw ? JSON.parse(raw) : {}
  } catch {
    payload = { raw }
  }

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || `Erreur GeniusPay (${response.status})`
    const error = new Error(message)
    error.statusCode = response.status >= 400 && response.status < 500 ? 400 : 502
    error.providerStatus = response.status
    throw error
  }

  return payload
}

export async function getGeniusPayPayment(reference) {
  if (typeof reference !== 'string' || !/^([A-Z0-9]+-)[A-Z0-9-]{4,}$/i.test(reference)) {
    const error = new Error('Référence de paiement invalide.')
    error.statusCode = 400
    throw error
  }

  const result = await geniusPayRequest(`/payments/${encodeURIComponent(reference)}`, {
    method: 'GET',
  })
  const payment = result?.data
  if (!result?.success || !payment) {
    const error = new Error('Transaction GeniusPay introuvable.')
    error.statusCode = 404
    throw error
  }
  return payment
}

export function validateAnimauxLifePayment(payment, expectedReference) {
  if (!payment || payment.reference !== expectedReference) {
    const error = new Error('La référence retournée par GeniusPay ne correspond pas à la demande.')
    error.statusCode = 422
    throw error
  }

  const metadata = payment.metadata || {}
  const isCurrentOrder = metadata.app === 'animauxlife'
  const isLegacyOrder = metadata.product === 'AnimauxLife Premium'
  if (!isCurrentOrder && !isLegacyOrder) {
    const error = new Error('Cette transaction ne correspond pas à une commande AnimauxLife.')
    error.statusCode = 403
    throw error
  }

  const plan = String(metadata.plan || '')
  const email = String(metadata.email || metadata.customer_email || payment.customer?.email || '')
  if (!Object.prototype.hasOwnProperty.call(PLAN_PRICES, plan)) {
    const error = new Error('Le forfait associé à cette transaction est invalide.')
    error.statusCode = 422
    throw error
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const error = new Error('Aucune adresse e-mail valide n’est associée à cette transaction.')
    error.statusCode = 422
    throw error
  }

  const expectedCurrency = String(metadata.currency || payment.currency || '').toUpperCase()
  const expectedAmount = Number(metadata.expected_amount)
  const price = PLAN_PRICES[plan][expectedCurrency]
  if (!Number.isFinite(price)) {
    const error = new Error('La devise de cette commande n’est pas prise en charge.')
    error.statusCode = 422
    throw error
  }

  // Pour les transactions XOF, la somme est connue et doit correspondre exactement
  // au tarif serveur. Les paiements étrangers peuvent être convertis côté gateway.
  if (expectedCurrency === 'XOF') {
    const expected = Number.isFinite(expectedAmount) ? expectedAmount : price
    if (Number(payment.amount) !== expected || String(payment.currency).toUpperCase() !== 'XOF') {
      const error = new Error('Le montant ou la devise de la transaction ne correspond pas au forfait demandé.')
      error.statusCode = 422
      throw error
    }
  } else if (String(payment.currency).toUpperCase() === expectedCurrency) {
    if (Number(payment.amount) !== price) {
      const error = new Error('Le montant payé ne correspond pas au tarif du forfait.')
      error.statusCode = 422
      throw error
    }
  }

  return {
    reference: payment.reference,
    status: String(payment.status || 'pending').toLowerCase(),
    amount: Number(payment.amount),
    currency: String(payment.currency || expectedCurrency).toUpperCase(),
    plan,
    planLabel: PLAN_LABELS[plan],
    email,
    metadata,
    customer: payment.customer || {},
  }
}
