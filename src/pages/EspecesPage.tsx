import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { CategoryFilter } from '../data/species'
import type { Species } from '../types'
import { SpeciesGrid } from '../components/SpeciesGrid'
import { SpeciesDetail } from '../components/SpeciesDetail'

export default function EspecesPage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<Species | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('Tous')

  const handleSelect = (s: Species) => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setSelected(s)
  }

  const handleBack = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setSelected(null)
  }

  return (
    <div className="relative">
      {/* Grille — cachée instantanément quand un animal est sélectionné */}
      <div style={{ display: selected ? 'none' : 'block' }}>
        <SpeciesGrid
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
          onSelect={handleSelect}
        />
      </div>

      {/* Détail — monté avec animation dès le clic */}
      {selected && (
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="pb-24"
        >
          <SpeciesDetail
            species={selected}
            onBack={handleBack}
            onSelect={handleSelect}
            onPremium={() => navigate('/premium')}
          />
        </motion.div>
      )}
    </div>
  )
}
