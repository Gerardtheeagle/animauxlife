import type { Billing, CurrencyCode } from '../types'

export interface CurrencyOption {
  code: CurrencyCode
  /** Libellé court du sélecteur */
  label: string
  /** Libellé complet (accessibilité) */
  name: string
  /** Code ISO transmis à Intl.NumberFormat */
  iso: string
  /** Vrai si la devise appartient à la zone Franc CFA */
  cfa: boolean
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'EUR', label: '€ EUR', name: 'Euro', iso: 'EUR', cfa: false },
  { code: 'USD', label: '$ USD', name: 'Dollar américain', iso: 'USD', cfa: false },
  { code: 'XOF', label: 'FCFA XOF', name: 'Franc CFA (Afrique de l’Ouest)', iso: 'XOF', cfa: true },
  { code: 'XAF', label: 'FCFA XAF', name: 'Franc CFA (Afrique centrale)', iso: 'XAF', cfa: true },
]

/**
 * Tarifs par devise. Les montants en FCFA sont arrondis à la centaine
 * (parité fixe : 1 € = 655,957 FCFA). Modifiez simplement ce tableau
 * pour ajuster les prix, ou remplacez-le par un appel à votre API.
 */
export const PRICES: Record<CurrencyCode, Record<Billing, number>> = {
  EUR: { monthly: 1.99, annual: 12.99, bundle: 15.00 },
  USD: { monthly: 6.49, annual: 13.99, bundle: 16.00 },
  XOF: { monthly: 3900, annual: 8500, bundle: 9800 },
  XAF: { monthly: 3900, annual: 8500, bundle: 9800 },
}

/** Prix habituels (barrés) par devise. */
export const REGULAR_PRICES: Record<CurrencyCode, Record<Billing, number>> = {
  EUR: { monthly: 10.00, annual: 20.00, bundle: 30.00 },
  USD: { monthly: 11.00, annual: 22.00, bundle: 33.00 },
  XOF: { monthly: 6500, annual: 13100, bundle: 19600 },
  XAF: { monthly: 6500, annual: 13100, bundle: 19600 },
}

/** Économie réalisée par rapport au prix habituel. */
export function savings(billing: Billing, code: CurrencyCode): number {
  return REGULAR_PRICES[code][billing] - PRICES[code][billing]
}

export function getCurrency(code: CurrencyCode): CurrencyOption {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]
}

export function formatPrice(amount: number, code: CurrencyCode): string {
  const { iso, cfa } = getCurrency(code)
  const locale = code === 'USD' ? 'en-US' : 'fr-FR'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: iso,
    minimumFractionDigits: cfa ? 0 : 2,
    maximumFractionDigits: cfa ? 0 : 2,
  }).format(amount)
}

/** Pourcentage d'économie de l'abonnement annuel par rapport à 12 mois. */
export function annualSavingsPercent(code: CurrencyCode): number {
  const { monthly, annual } = PRICES[code]
  return Math.round((1 - annual / (monthly * 12)) * 100)
}
