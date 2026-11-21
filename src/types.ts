export type ConservationStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR'

export type Category = 'Mammifères' | 'Oiseaux' | 'Marins' | 'Reptiles & Amphibiens' | 'Insectes & Invertébrés'

export interface Species {
  id: string
  name: string
  scientific: string
  category: Category
  status: ConservationStatus
  /** URL de l'image (remplaçable par /images/xxx.jpg dans /public) */
  image: string
  emoji: string
  /** Dégradé de repli si l'image ne charge pas ; [1] sert aussi de couleur d'accent */
  gradient: [string, string]
  habitat: string
  region: string
  diet: string
  weight: string
  lifespan: string
  population: string
  summary: string
  description: string
  facts: string[]
}

export type CurrencyCode = 'EUR' | 'USD' | 'XOF' | 'XAF'

export type Billing = 'monthly' | 'annual' | 'bundle'
