import { motion } from 'framer-motion'

const FACTS = [
  { emoji: '🦁', text: "Le rugissement du lion s'entend a 8 km" },
  { emoji: '🐬', text: 'Le dauphin dort un hemisphere cerebral a la fois' },
  { emoji: '🐘', text: "L'elephant communique par infrasons sur des km" },
  { emoji: '🦅', text: "L'aigle royal pique a plus de 200 km/h" },
  { emoji: '🐼', text: 'Le panda mange jusqu\'a 38 kg de bambou par jour' },
  { emoji: '🐆', text: 'La panthere des neiges bondit sur 15 m' },
  { emoji: '🦍', text: 'Chaque gorille a une empreinte nasale unique' },
  { emoji: '🐅', text: 'Les rayures du tigre sont uniques comme des empreintes' },
  { emoji: '🐋', text: 'La baleine bleue est l\'animal le plus grand jamais connu' },
  { emoji: '🦜', text: 'Certains perroquets ont le QI cognitif d\'un enfant de 5 ans' },
  { emoji: '🐙', text: 'La pieuvre possede 3 coeurs et un sang bleu' },
  { emoji: '🦩', text: 'Les flamants naissent gris et deviennent roses par leur alimentation' },
]

const TRACK = [...FACTS, ...FACTS]

export function AnimalFacts() {
  return (
    <div className="relative overflow-hidden border-y border-white/[0.07] bg-mineral-900/40 py-6 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-mineral-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-mineral-950 to-transparent" />

      <motion.div
        className="flex gap-10 whitespace-nowrap"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 38, ease: 'linear', repeat: Infinity }}
      >
        {TRACK.map((f, i) => (
          <span key={i} className="inline-flex shrink-0 items-center gap-3 text-sm text-stone-300">
            <span className="text-xl">{f.emoji}</span>
            <span>{f.text}</span>
            <span className="ml-4 text-gold-500">•</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}
