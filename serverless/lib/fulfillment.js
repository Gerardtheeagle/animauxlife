const PLAN_PDFS = {
  monthly: [
    { path: '/pdf/AnimauxLife_Book_25_animaux.pdf', label: 'AnimauxLife Book — 25 Animaux Domestiques' },
  ],
  annual: [
    { path: '/pdf/AnimauxLife_Book_50_animaux.pdf', label: 'AnimauxLife Book — 50 Animaux Sauvages' },
  ],
  bundle: [
    { path: '/pdf/AnimauxLife_Book_50_animaux.pdf', label: 'AnimauxLife Book — 50 Animaux Sauvages' },
    { path: '/pdf/AnimauxLife_Book_25_animaux.pdf', label: 'AnimauxLife Book — 25 Animaux Domestiques' },
  ],
}

function emailConfig() {
  return {
    serviceId: process.env.EMAILJS_SERVICE_ID || process.env.VITE_EMAILJS_SERVICE_ID,
    templateId: process.env.EMAILJS_TEMPLATE_ID_PAYMENT || process.env.VITE_EMAILJS_TEMPLATE_ID_PAYMENT,
    publicKey: process.env.EMAILJS_PUBLIC_KEY || process.env.VITE_EMAILJS_PUBLIC_KEY,
  }
}

async function redisCommand(command) {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  })

  if (!response.ok) {
    throw new Error(`Upstash Redis a répondu avec le statut ${response.status}.`)
  }
  const payload = await response.json()
  return payload.result
}

async function reserveEmail(reference) {
  const result = await redisCommand([
    'SET',
    `animauxlife:payment-email:${reference}`,
    'PROCESSING',
    'NX',
    'EX',
    '900',
  ])

  // Sans Redis, on conserve un fonctionnement compatible, mais sans garantie
  // d'idempotence entre plusieurs instances serverless.
  if (result === null) {
    console.warn('UPSTASH_REDIS_REST_URL/TOKEN absents : anti-doublon e-mail désactivé.')
    return { acquired: true, persistent: false }
  }
  return { acquired: result === 'OK', persistent: true }
}

async function markEmailSent(reference, persistent) {
  if (!persistent) return
  await redisCommand([
    'SET',
    `animauxlife:payment-email:${reference}`,
    'SENT',
    'EX',
    '2592000',
  ])
}

async function releaseEmail(reference, persistent) {
  if (!persistent) return
  await redisCommand(['DEL', `animauxlife:payment-email:${reference}`])
}

async function getEmailState(reference) {
  const result = await redisCommand(['GET', `animauxlife:payment-email:${reference}`])
  if (result === 'SENT') return 'sent'
  if (result === 'PROCESSING') return 'processing'
  return 'unknown'
}

export async function sendPaymentEmailOnce(order, siteUrl) {
  const { serviceId, templateId, publicKey } = emailConfig()
  if (!serviceId || !templateId || !publicKey) {
    throw new Error('La configuration EmailJS serveur est incomplète.')
  }

  const reservation = await reserveEmail(order.reference)
  if (!reservation.acquired) {
    const state = await getEmailState(order.reference)
    return { emailStatus: state === 'sent' ? 'sent' : 'processing', duplicate: true }
  }

  try {
    const pdfs = PLAN_PDFS[order.plan] || []
    const templateParams = {
      to_email: order.email,
      plan_label: order.planLabel,
      download_url: `${siteUrl}/telechargement?reference=${encodeURIComponent(order.reference)}`,
      pdf_1_url: pdfs[0] ? `${siteUrl}${pdfs[0].path}` : '',
      pdf_1_label: pdfs[0]?.label || '',
      pdf_2_url: pdfs[1] ? `${siteUrl}${pdfs[1].path}` : '',
      pdf_2_label: pdfs[1]?.label || '',
      payment_reference: order.reference,
    }

    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: templateParams,
      }),
    })

    if (!response.ok) {
      const detail = await response.text()
      throw new Error(`EmailJS (${response.status}) : ${detail}`)
    }

    await markEmailSent(order.reference, reservation.persistent)
    return { emailStatus: 'sent', duplicate: false }
  } catch (error) {
    await releaseEmail(order.reference, reservation.persistent).catch((redisError) => {
      console.error('Impossible de libérer le verrou e-mail Redis :', redisError)
    })
    throw error
  }
}
