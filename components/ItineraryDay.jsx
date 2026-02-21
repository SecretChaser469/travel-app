import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SkeletonHotel from './SkeletonHotel'
import HotelCard from './HotelCard'

export default function ItineraryDay({ day }){
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  function handleRegenerate(){
    setLoading(true)
    setTimeout(()=>{
      setLoading(false)
      // subtle visual cue: briefly collapse and reopen
      setOpen(false)
      setTimeout(()=>setOpen(true), 60)
    }, 1100)
  }

  return (
    <motion.div layout className="glass-card p-4 rounded-lg">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">{day.title}</h3>
          <p className="text-sm text-slate-300">{day.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleRegenerate} className="btn-accent px-3 py-1 rounded-md text-sm">Regenerate</button>
          <button onClick={()=>setOpen(o=>!o)} className="px-3 py-1 bg-white/6 rounded-md text-sm">{open? 'Collapse' : 'Expand'}</button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div layout initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.35}} className="mt-3 space-y-3">
            {loading ? (
              <div className="space-y-2">
                <SkeletonHotel />
                <SkeletonHotel />
              </div>
            ) : (
              day.hotels.map((h,idx)=> <HotelCard key={idx} hotel={h} />)
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
