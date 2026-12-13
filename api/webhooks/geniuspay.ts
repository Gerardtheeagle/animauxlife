// api/webhooks/geniuspay.ts
import { parseWebhookEvent } from 'geniuspay-react/server';

declare const process: {
  env: {
    GENIUSPAY_WEBHOOK_SECRET?: string;
  };
};

// 👇 CRUCIAL : Désactive le parsing automatique de Vercel pour cette route
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const secret = process.env.GENIUSPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error('GENIUSPAY_WEBHOOK_SECRET is not configured');
    return res.status(500).json({ error: 'Webhook configuration error' });
  }

  // 👇 Lecture du body brut (puisque bodyParser est désactivé)
  const rawBody = await new Promise<string>((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: any) => {
      data += chunk;
    });
    req.on('end', () => {
      resolve(data);
    });
    req.on('error', reject);
  });

  const signature = req.headers['x-webhook-signature'] || '';
  const timestamp = req.headers['x-webhook-timestamp'] || '';

  let event;
  try {
    event = await parseWebhookEvent(
      rawBody,
      { 'x-webhook-signature': signature, 'x-webhook-timestamp': timestamp },
      secret
    );
  } catch (error) {
    console.error('Signature webhook invalide:', error);
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Traitement de l'événement
  switch (event.event) {
    case 'payment.success':
      console.log('✅ Paiement réussi:', event.data.reference);
      // 👉 C'est ICI que vous pouvez déclencher l'envoi de l'e-mail avec les PDF
      // ou mettre à jour votre base de données.
      break;
    case 'payment.failed':
      console.log('❌ Paiement échoué:', event.data.reference);
      break;
  }

  return res.status(200).json({ received: true });
}