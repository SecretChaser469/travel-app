import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const quotes = [
  'Traveling — it leaves you speechless, then turns you into a storyteller.',
  'The world is a book and those who do not travel read only one page.',
  'To travel is to live.',
  'Not all those who wander are lost.'
]

export default function LoadingScreen({ show }){
  const [progress, setProgress] = useState(8)
  const [qIndex, setQIndex] = useState(0)

  useEffect(()=>{
    if(!show) return
    setProgress(8)
    const id = setInterval(()=>{
      setProgress(p => Math.min(98, p + Math.round(Math.random()*8)))
    }, 350)
    const qid = setInterval(()=> setQIndex(i=> (i+1)%quotes.length), 2000)
    return ()=>{ clearInterval(id); clearInterval(qid) }
  },[show])

  useEffect(()=>{
    if(!show) return
    const fin = setTimeout(()=> setProgress(100), 4200)
    return ()=> clearTimeout(fin)
  },[show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <motion.div initial={{scale:0.98}} animate={{scale:1}} className="w-full max-w-xl p-6 rounded-xl glass-card">
            <div className="flex items-center gap-4">
              <motion.div animate={{rotate: 360}} transition={{repeat: Infinity, duration:1.6, ease: 'linear'}} className="w-12 h-12 flex items-center justify-center bg-white/6 rounded-full">
                ✈️
              </motion.div>
              <div className="flex-1">
                <div className="text-lg font-semibold">Generating itinerary</div>
                <div className="text-sm text-slate-300 mt-1">{quotes[qIndex]}</div>
                <div className="mt-4 w-full bg-white/6 rounded-full h-2 overflow-hidden">
                  <motion.div initial={{width: '0%'}} animate={{width: `${progress}%`}} transition={{duration:0.3}} className="h-full" style={{background: 'linear-gradient(90deg, var(--accent), #6366f1)'}} />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
