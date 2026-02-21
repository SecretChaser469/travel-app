import React from 'react'
import { useRouter } from 'next/router'
import { motion } from 'framer-motion'
import Link from 'next/link'
import ThemeToggle from './ThemeToggle'

const pageVariants = {
  hidden: { opacity: 0, y: 12 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeInOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.3, ease: 'easeInOut' } }
}

export default function MainLayout({ children }){
  const router = useRouter()
  return (
    <motion.div
      initial="hidden"
      animate="enter"
      exit="exit"
      variants={pageVariants}
      key={router.route}
      className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
    >
      <header className="w-full border-b" style={{borderColor:'var(--border)'}}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-lg font-bold link-accent">AI Travel</Link>
            <nav className="hidden md:flex items-center gap-3 text-sm">
              <Link href="/dashboard" className="text-slate-500 hover:link-accent">Dashboard</Link>
              <Link href="/itineraries" className="text-slate-500 hover:link-accent">Itineraries</Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
    </motion.div>
  )
}
