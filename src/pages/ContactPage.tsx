import { motion } from 'framer-motion'
import { Contact } from '../components/Contact'

export default function ContactPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <Contact />
    </motion.div>
  )
}
