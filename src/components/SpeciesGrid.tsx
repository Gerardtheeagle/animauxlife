import { useMemo, useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { CATEGORIES, SPECIES, matchesQuery } from '../data/species'
import type { CategoryFilter } from '../data/species'
import type { Species } from '../types'
import { SpeciesCard } from './SpeciesCard'
import { Reveal } from './ui/Reveal'

const PAGE_SIZE = 6

interface SpeciesGridProps {
  query: string
  onQueryChange: (q: string) => void
  category: CategoryFilter
  onCategoryChange: (c: CategoryFilter) => void
  onSelect: (species: Species) => void
}

export function SpeciesGrid({ query, onQueryChange, category, onCategoryChange, onSelect }: SpeciesGridProps) {
  const [page, setPage] = useState(1)

  const filtered = useMemo(
    () => SPECIES.filter((s) => (category === 'Tous' || s.category === category) && matchesQuery(s, query)),
    [query, category],
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // Revenir à la page 1 quand les filtres changent
  useEffect(() => {
    setPage(1)
  }, [query, category])

  const goTo = (p: number) => {
    setPage(p)
    document.getElementById('especes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="especes" className="section-y relative">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Catalogue</span>
          <h2 className="section-title mt-5">
            Explorez plus de <span className="text-gradient">5 000 espèces</span>
          </h2>
          <p className="mt-4 text-stone-400">
            Survolez une carte pour découvrir son statut de conservation, puis ouvrez la fiche complète.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10 space-y-4">
          {/* Filtres catégories */}
          <div
            role="tablist"
            aria-label="Filtrer par catégorie"
            className="glass grid grid-cols-3 gap-1.5 rounded-2xl p-2 sm:grid-cols-6"
          >
            {CATEGORIES.map((c) => (
              <button
                key={c}
                role="tab"
                type="button"
                aria-selected={category === c}
                onClick={() => onCategoryChange(c)}
                className="relative rounded-xl px-3 py-2.5 text-xs font-medium text-stone-300 transition-colors hover:text-white aria-selected:text-mineral-950"
              >
                {category === c && (
                  <motion.span
                    layoutId="category-pill"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 leading-tight">{c}</span>
              </button>
            ))}
          </div>

          {/* Barre de recherche */}
          <div className="glass flex items-center gap-2 rounded-full px-4 focus-within:border-aqua/50">
            <Search size={16} className="shrink-0 text-stone-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Filtrer par nom, habitat, région…"
              aria-label="Filtrer les espèces"
              className="h-11 w-full bg-transparent text-sm text-white outline-none placeholder:text-stone-500"
            />
            {query && (
              <button type="button" onClick={() => onQueryChange('')} aria-label="Effacer la recherche">
                <X size={16} className="text-stone-400 hover:text-white" />
              </button>
            )}
          </div>

          {/* Compteur de résultats */}
          {filtered.length > 0 && (
            <p className="text-right text-xs text-stone-500">
              {filtered.length} espèce{filtered.length > 1 ? 's' : ''} · page {page}/{totalPages}
            </p>
          )}
        </Reveal>

        {/* Grille */}
        <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {pageItems.map((s, i) => (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, y: 40, scale: 0.93 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <SpeciesCard species={s} onSelect={onSelect} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-16 text-center text-stone-400"
          >
            Aucune espèce ne correspond à votre recherche dans cet aperçu du catalogue.
          </motion.p>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            {/* Précédent */}
            <button
              onClick={() => goTo(page - 1)}
              disabled={page === 1}
              aria-label="Page précédente"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-stone-300 transition hover:border-gold-400/40 hover:text-gold-300 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Numéros de pages */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              const isActive = p === page
              const isNear = Math.abs(p - page) <= 1
              const isEdge = p === 1 || p === totalPages

              if (!isNear && !isEdge) {
                // Afficher … une seule fois de chaque côté
                if (p === 2 || p === totalPages - 1) {
                  return (
                    <span key={p} className="px-1 text-stone-600 select-none">
                      …
                    </span>
                  )
                }
                return null
              }

              return (
                <button
                  key={p}
                  onClick={() => goTo(p)}
                  aria-label={`Page ${p}`}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition"
                >
                  {isActive && (
                    <motion.span
                      layoutId="page-pill"
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 shadow-gold"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      isActive ? 'text-mineral-950' : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    {p}
                  </span>
                </button>
              )
            })}

            {/* Suivant */}
            <button
              onClick={() => goTo(page + 1)}
              disabled={page === totalPages}
              aria-label="Page suivante"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-stone-300 transition hover:border-gold-400/40 hover:text-gold-300 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
