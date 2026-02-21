import React from 'react'
import { motion } from 'framer-motion'

export default function ProgressBar({ value = 50, label }){
  const grad = `linear-gradient(90deg, var(--accent), #6366f1)`
  return (
    <div>
      {label && <div className="text-sm mb-2 text-slate-300">{label}</div>}
      <div className="w-full bg-white/6 h-2 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8, ease: 'easeInOut' }} className="h-full" style={{ background: grad }} />
      </div>
    </div>
  )
}
