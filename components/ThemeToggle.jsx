import React from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { useToasts } from './ToastProvider'

export default function ThemeToggle(){
  const { theme, toggleTheme } = useTheme()
  const { addToast } = useToasts()
  const dark = theme === 'dark'

  function handleToggle(){
    toggleTheme()
    addToast(dark ? 'Light mode enabled' : 'Dark mode enabled')
  }

  return (
    <button aria-label="Toggle theme" onClick={handleToggle} className="relative w-20 h-10 rounded-full p-1 bg-white/6 flex items-center toggle-glow" style={{transition: 'box-shadow 0.25s'}}>
      <motion.span layout className={`w-8 h-8 rounded-full bg-white/90 flex items-center justify-center`} animate={{ x: dark? 44: 2 }} transition={{ duration: 0.3, ease: 'easeInOut' }}>
        {dark? '🌙' : '☀️'}
      </motion.span>
    </button>
  )
}
