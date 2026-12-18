import { useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Search } from 'lucide-react'
import { SPECIES, matchesQuery } from '../data/species'
import { STATUS_META } from '../data/status'
import type { Species } from '../types'

interface SearchBarProps {
  onSelect: (species: Species) => void
  onSubmit: (query: string) => void
}

export function SearchBar({ onSelect, onSubmit }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)

  const results = useMemo(
    () => (query.trim() ? SPECIES.filter((s) => matchesQuery(s, query)).slice(0, 5) : SPECIES.slice(0, 4)),
    [query],
  )

  // Entrée « voir tous les résultats » ajoutée à la fin de la liste
  const total = results.length + (query.trim() ? 1 : 0)

  const choose = (i: number) => {
    if (i < results.length) {
      onSelect(results[i])
    } else {
      onSubmit(query)
    }
    setOpen(false)
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setIndex((i) => (total ? (i + 1) % total : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((i) => (total ? (i - 1 + total) % total : 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (open && total && index < total) choose(index)
      else {
        onSubmit(query)
        setOpen(false)
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div
      className="relative mx-auto w-full max-w-2xl"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <div className="glass-strong flex items-center gap-3 rounded-full px-5 py-2 shadow-[0_0_40px_rgba(34,229,255,0.08)] transition focus-within:border-aqua/50 focus-within:shadow-aqua">
        <Search size={20} className="shrink-0 text-aqua" />
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKey}
          placeholder="Rechercher parmi plus de 5 000 espèces…"
          className="h-11 w-full bg-transparent text-sm text-white outline-none placeholder:text-stone-500 sm:text-base"
        />
        <button
          type="button"
          onClick={() => {
            onSubmit(query)
            setOpen(false)
          }}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-gold-400 px-4 text-sm font-semibold text-mineral-950 transition hover:bg-gold-300"
        >
          <span className="hidden sm:inline">Explorer</span>
          <ArrowRight size={16} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="search-suggestions"
            role="listbox"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass-strong absolute left-0 right-0 top-full z-30 mt-3 overflow-hidden rounded-3xl p-2 text-left shadow-2xl"
          >
            {results.length === 0 && (
              <li className="px-4 py-3 text-sm text-stone-400">Aucune fiche trouvée dans l’aperçu.</li>
            )}
            {results.map((s, i) => (
              <li key={s.id} role="option" aria-selected={index === i}>
                <button
                  type="button"
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => choose(i)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                    index === i ? 'bg-white/10' : ''
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-xl">
                    {s.emoji}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-white">{s.name}</span>
                    <span className="block text-xs italic text-stone-400">{s.scientific}</span>
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_META[s.status].badge}`}
                  >
                    {s.status}
                  </span>
                </button>
              </li>
            ))}
            {query.trim() && (
              <li role="option" aria-selected={index === results.length}>
                <button
                  type="button"
                  onMouseEnter={() => setIndex(results.length)}
                  onClick={() => choose(results.length)}
                  className={`flex w-full items-center justify-between rounded-2xl px-4 py-2.5 text-sm text-gold-300 transition ${
                    index === results.length ? 'bg-white/10' : ''
                  }`}
                >
                  Voir tous les résultats pour « {query} »
                  <ArrowRight size={14} />
                </button>
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
