// Emplacement : api/payments.js (à la racine du projet, pas dans src)
const GENIUSPAY_URL = 'https://geniuspay.ci/api/v1/merchant/payments'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ message: 'Méthode non autorisée' })
  }

  const { GENIUSPAY_API_KEY, GENIUSPAY_API_SECRET } = process.env
  if (!GENIUSPAY_API_KEY || !GENIUSPAY_API_SECRET) {
    return res.status(500).json({ message: 'Clés GeniusPay absentes sur le serveur' })
  }

  try {
    const response = await fetch(GENIUSPAY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-API-Key': GENIUSPAY_API_KEY,
        'X-API-Secret': GENIUSPAY_API_SECRET,
      },
      body: JSON.stringify(req.body),
    })

    const text = await response.text()
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json')
    return res.status(response.status).send(text)
  } catch (error) {
    console.error(error)
    return res.status(502).json({ message: 'GeniusPay est injoignable' })
  }
}