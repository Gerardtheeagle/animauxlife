import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { CategoryFilter } from '../data/species'
import type { Species } from '../types'
import { SpeciesGrid } from '../components/SpeciesGrid'
import { SpeciesDetail } from '../components/SpeciesDetail'

export default function EspecesPage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<Species | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('Tous')

  return (
    <AnimatePresence mode="wait">
      {selected ? (
        <motion.div
          key={`detail-${selected.id}`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pb-24"
        >
          <SpeciesDetail
            species={selected}
            onBack={() => setSelected(null)}
            onSelect={setSelected}
            onPremium={() => navigate('/premium')}
          />
        </motion.div>
      ) : (
        <motion.div
          key="especes-grid"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <SpeciesGrid
            query={query}
            onQueryChange={setQuery}
            category={category}
            onCategoryChange={setCategory}
            onSelect={setSelected}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
