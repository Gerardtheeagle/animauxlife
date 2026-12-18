import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Reveal } from '../ui/Reveal'

const NOTES = [
  {
    region: 'Savane, Kenya',
    date: 'Mars 2024',
    title: 'La matriarche de 60 ans',
    body: "L'elephante Nobela guide son troupeau de 23 individus vers un point d'eau decouvert grace a sa memoire. Elle connait des chemins non empruntes depuis plus de 30 ans.",
    color: '#9a8a70',
    emoji: '🐘',
  },
  {
    region: 'Volcans Virunga, Rwanda',
    date: 'Janvier 2024',
    title: 'Naissance dans le brouillard',
    body: "Silverback Inshuti observe attentivement la naissance du 4e bebe gorille du groupe. Les femelles forment un cercle protecteur autour de la mere pendant les premieres heures.",
    color: '#3f8f55',
    emoji: '🦍',
  },
  {
    region: 'Baie de Douarnenez, France',
    date: 'Juillet 2024',
    title: 'Chasse cooperative',
    body: "Une dizaine de dauphins encerclent un banc de maquereaux en synchronisation parfaite. Les chercheurs enregistrent 14 sifflements distincts coordonnant chaque mouvement.",
    color: '#1f9fc4',
    emoji: '🐬',
  },
  {
    region: 'Ladakh, Inde',
    date: 'Novembre 2023',
    title: 'Le fantome capture',
    body: "Pour la premiere fois en 7 ans de terrain, une camera-piege filme une panthere des neiges a 4 400 m d'altitude pendant 42 secondes. Les scientifiques identifient 3 jeunes avec elle.",
    color: '#8aa3b8',
    emoji: '🐆',
  },
  {
    region: 'Sundarbans, Bangladesh',
    date: 'Fevrier 2024',
    title: 'Nage nocturne du tigre',
    body: "Les releves GPS revelent qu'un tigre traverse regulierement des bras de mer de plus de 3 km en pleine nuit pour atteindre des iles inhabitees, elargissant son territoire.",
    color: '#e8742a',
    emoji: '🐅',
  },
  {
    region: 'Ecosse, Cairngorms',
    date: 'Juin 2024',
    title: "Famille d'aigles en vol",
    body: "Pour la premiere fois depuis 100 ans, trois couples d'aigles royaux nichent dans le meme massif. Le programme de reintroduction affiche un taux de survie record de 83 %.",
    color: '#b7893a',
    emoji: '🦅',
  },
]

export function FieldNotes() {
  const trackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0.1, 0.9], ['0%', '-52%'])

  return (
    <section ref={trackRef} className="relative overflow-hidden py-20">
      <Reveal className="container-x mb-12 text-center">
        <span className="eyebrow">Journal de terrain</span>
        <h2 className="section-title mt-5">
          Des decouvertes{' '}
          <span className="text-gradient">chaque semaine</span>
        </h2>
        <p className="mt-4 text-stone-400">
          Les naturalistes et chercheurs partenaires partagent leurs observations les plus marquantes depuis le terrain.
        </p>
      </Reveal>

      <div className="relative h-[380px] overflow-hidden">
        <motion.div
          style={{ x }}
          className="absolute left-6 flex h-full gap-6 pr-6"
        >
          {NOTES.map((note, i) => (
            <motion.article
              key={note.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="glass flex h-72 w-80 shrink-0 flex-col justify-between rounded-3xl p-7 transition-all duration-300 hover:-translate-y-2 hover:shadow-gold"
              style={{ borderColor: `${note.color}30` }}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{note.emoji}</span>
                  <span className="text-xs text-stone-500">{note.date}</span>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider" style={{ color: note.color }}>
                  {note.region}
                </p>
                <h3 className="mt-3 font-display text-lg leading-snug text-white">{note.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-400 line-clamp-4">{note.body}</p>
              </div>

              <motion.div
                className="mt-4 h-0.5 origin-left rounded-full"
                style={{ background: note.color }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4 + i * 0.1 }}
              />
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
