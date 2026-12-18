import type { ConservationStatus } from '../types'

interface StatusMeta {
  code: ConservationStatus
  label: string
  description: string
  /** Couleur hexadécimale (barres, pastilles) */
  hex: string
  /** Classes Tailwind pour le badge */
  badge: string
}

export const STATUS_META: Record<ConservationStatus, StatusMeta> = {
  LC: {
    code: 'LC',
    label: 'Préoccupation mineure',
    description: 'Espèce à faible risque d’extinction.',
    hex: '#4fb67a',
    badge: 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300',
  },
  NT: {
    code: 'NT',
    label: 'Quasi menacée',
    description: 'Proche du seuil de menace dans un avenir proche.',
    hex: '#a3d65c',
    badge: 'border-lime-400/40 bg-lime-400/15 text-lime-300',
  },
  VU: {
    code: 'VU',
    label: 'Vulnérable',
    description: 'Risque élevé d’extinction à l’état sauvage.',
    hex: '#e8cf74',
    badge: 'border-yellow-400/40 bg-yellow-400/15 text-yellow-300',
  },
  EN: {
    code: 'EN',
    label: 'En danger',
    description: 'Risque très élevé d’extinction à l’état sauvage.',
    hex: '#f59e42',
    badge: 'border-orange-400/40 bg-orange-400/15 text-orange-300',
  },
  CR: {
    code: 'CR',
    label: 'En danger critique',
    description: 'Risque extrêmement élevé d’extinction à l’état sauvage.',
    hex: '#ef5b5b',
    badge: 'border-red-400/40 bg-red-400/15 text-red-300',
  },
}

export const STATUS_ORDER: ConservationStatus[] = ['LC', 'NT', 'VU', 'EN', 'CR']
