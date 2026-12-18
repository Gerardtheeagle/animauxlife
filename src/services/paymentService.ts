import type { Billing, CurrencyCode } from '../types'

const SESSION_KEY = 'animauxlife_pending_order'

export interface PendingPaymentOrder {
  plan: Billing
  email: string
  reference: string
  createdAt: number
}

export interface CreatePaymentInput {
  plan: Billing
  currency: CurrencyCode
  method: 'card' | 'wave' | 'orange'
  email: string
  phone?: string
  country?: string
}

export async function createGeniusPayPayment(input: CreatePaymentInput) {
  const response = await fetch('/api/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  const result = await response.json().catch(() => ({}))
  if (!response.ok || !result?.success || !result?.paymentUrl || !result?.reference) {
    throw new Error(result?.message || 'Impossible de démarrer le paiement. Veuillez réessayer.')
  }

  return {
    reference: String(result.reference),
    paymentUrl: String(result.paymentUrl),
    status: String(result.status || 'pending'),
  }
}

export function savePendingOrder(order: PendingPaymentOrder) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(order))
  } catch (error) {
    console.error('Impossible de sauvegarder la référence de paiement dans la session :', error)
  }
}

export function getPendingOrder(): PendingPaymentOrder | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const order = JSON.parse(raw) as Partial<PendingPaymentOrder>
    if (
      !order ||
      typeof order.reference !== 'string' ||
      typeof order.email !== 'string' ||
      typeof order.plan !== 'string'
    ) return null

    return {
      plan: order.plan as Billing,
      email: order.email,
      reference: order.reference,
      createdAt: Number(order.createdAt || 0),
    }
  } catch {
    return null
  }
}

export function clearPendingOrder(reference: string) {
  const order = getPendingOrder()
  if (order?.reference === reference) {
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch (error) {
      console.error('Impossible de nettoyer la session de paiement :', error)
    }
  }
}

export interface PaymentStatusResponse {
  success: boolean
  reference: string
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'expired' | 'cancelled' | string
  plan: Billing
  planLabel: string
  email: string
  emailStatus: 'sent' | 'processing' | 'failed' | 'pending' | string
}

export async function fetchPaymentStatus(reference: string): Promise<PaymentStatusResponse> {
  const response = await fetch(`/api/payment-status?reference=${encodeURIComponent(reference)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || 'La vérification du paiement a échoué.')
  }
  return result as PaymentStatusResponse
}
