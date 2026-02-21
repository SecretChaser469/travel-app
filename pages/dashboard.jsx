import React from 'react'
import AnimatedCounter from '../components/AnimatedCounter'
import ProgressBar from '../components/ProgressBar'
import ThemeToggle from '../components/ThemeToggle'
import { useTheme } from '../context/ThemeContext'
import AccentPicker from '../components/AccentPicker'
import { motion } from 'framer-motion'
import { motion } from 'framer-motion'

export default function Dashboard(){
  const { theme } = useTheme()

  return (
    <div className="space-y-6">
      <motion.h1 initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.4}} className="text-3xl font-bold">Dashboard</motion.h1>

      <div className="flex items-center justify-between">
        <div />
        <div className="flex items-center gap-3">
          <div className="text-sm text-slate-400">Theme</div>
          <ThemeToggle />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div whileHover={{ y:-6 }} className="p-4 glass-card rounded-lg">
          <div className="text-sm text-slate-400">Trips planned</div>
          <AnimatedCounter value={24} />
        </motion.div>
        <motion.div whileHover={{ y:-6 }} className="p-4 glass-card rounded-lg">
          <div className="text-sm text-slate-400">Upcoming trips</div>
          <AnimatedCounter value={3} />
        </motion.div>
        <motion.div whileHover={{ y:-6 }} className="p-4 glass-card rounded-lg">
          <div className="text-sm text-slate-400">Saved hotels</div>
          <AnimatedCounter value={12} />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div className="p-4 glass-card rounded-lg">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-400">Budget usage</div>
            <div className="text-sm font-medium">$1,200</div>
          </div>
          <div className="mt-3">
            <ProgressBar value={64} label="Overall" />
            <div className="mt-3 grid grid-cols-1 gap-2">
              <ProgressBar value={40} label="Flights" />
              <ProgressBar value={72} label="Hotels" />
            </div>
          </div>
        </motion.div>

        <motion.div className="p-4 glass-card rounded-lg">
          <div className="text-sm text-slate-400">Recent trips</div>
          <motion.ul initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{delay:0.06}} className="mt-3 space-y-2">
            <motion.li whileHover={{ x:6 }} className="p-3 rounded-md bg-white/3">Paris — Jul 2025</motion.li>
            <motion.li whileHover={{ x:6 }} className="p-3 rounded-md bg-white/3">Tokyo — Mar 2025</motion.li>
            <motion.li whileHover={{ x:6 }} className="p-3 rounded-md bg-white/3">Goa — Jan 2025</motion.li>
          </motion.ul>
        </motion.div>
      </div>
      
      <motion.section initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:0.35}} className="p-4 glass-card rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Personalization</h3>
            <p className="text-sm text-slate-400 mt-1">Switch between light and dark mode for better viewing comfort.</p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
          <div className="col-span-2">
            <div className="text-sm text-slate-400">Theme preview</div>
            <div className="mt-2 p-3 card-bg rounded-md">
              <div className="text-sm font-medium">{theme === 'dark' ? 'Dark' : 'Light'} mode preview</div>
              <div className="text-xs text-slate-400 mt-1">Cards, background and text will follow this theme.</div>
            </div>
          </div>
          <div>
            <div className="text-sm text-slate-400">Accent</div>
            <div className="mt-2">
              <AccentPicker />
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  )
}
