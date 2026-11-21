import { motion } from 'framer-motion'
import { Conservation } from '../components/Conservation'

export default function ConservationPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <Conservation />
    </motion.div>
  )
}
