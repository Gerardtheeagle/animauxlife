import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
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
      {/* Contenu accueil — caché instantanément quand un détail est ouvert */}
      <div style={{ display: selected ? 'none' : 'block' }}>
        <Hero
          onSelectSpecies={handleSelect}
          onSearch={handleSearch}
          onExplore={scrollToSpecies}
          onPremium={() => navigate('/premium')}
        />
        <AnimalFacts />
        <FeaturedSpecies onSelect={handleSelect} />
        <WhyStudyAnimals />
        <WorldStatsSection />
        <FieldNotes />
        <ScienceSection />
        {/* <SpeciesGrid
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
          onSelect={handleSelect}
        /> */}
        <MarketingCTA />
      </div>

      {/* Détail espèce — monté avec animation dès le clic */}
      {selected && (
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="pb-24"
        >
          {/* <SpeciesDetail
            species={selected}
            onBack={handleBack}
            onSelect={handleSelect}
            onPremium={() => navigate('/premium')}
          /> */}
        </motion.div>
      )}
    </div>
  )
}
