import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { CategoryFilter } from '../data/species'
import type { Species } from '../types'
import { Hero } from '../components/Hero'
import { SpeciesGrid } from '../components/SpeciesGrid'
import { SpeciesDetail } from '../components/SpeciesDetail'
import { AnimalFacts } from '../components/home/AnimalFacts'
import { WhyStudyAnimals } from '../components/home/WhyStudyAnimals'
import { FeaturedSpecies } from '../components/home/FeaturedSpecies'
import { WorldStatsSection } from '../components/home/WorldStatsSection'
import { ScienceSection } from '../components/home/ScienceSection'
import { FieldNotes } from '../components/home/FieldNotes'
import { MarketingCTA } from '../components/home/MarketingCTA'

export default function HomePage() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<Species | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('Tous')

  const scrollToSpecies = () => {
    document.getElementById('especes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSearch = (q: string) => {
    setQuery(q)
    setCategory('Tous')
    scrollToSpecies()
  }

  const openSpecies = (s: Species) => setSelected(s)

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
            onSelect={openSpecies}
            onPremium={() => navigate('/premium')}
          />
        </motion.div>
      ) : (
        <motion.div
          key="home-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* 1. Hero plein écran */}
          <Hero
            onSelectSpecies={openSpecies}
            onSearch={handleSearch}
            onExplore={scrollToSpecies}
            onPremium={() => navigate('/premium')}
          />

          {/* 2. Ticker de faits animaliers — transition visuelle */}
          <AnimalFacts />

          {/* 3. Espèces à la une — cartes 3D hover */}
          <FeaturedSpecies onSelect={openSpecies} />

          {/* 4. Pourquoi étudier les animaux — parallax + piliers */}
          <WhyStudyAnimals />

          {/* 5. Biodiversité en chiffres — radar + CountUp */}
          <WorldStatsSection />

          {/* 6. Journal de terrain — scroll horizontal */}
          <FieldNotes />

          {/* 7. Méthodes scientifiques — animations gauche/droite */}
          <ScienceSection />

          {/* 9. CTA marketing — shimmer + particules */}
          <MarketingCTA />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
