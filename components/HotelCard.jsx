import React, { useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'

function Stars({ rating=4.5 }){
  const pct = Math.max(0, Math.min(5, rating)) / 5 * 100
  const controls = useAnimation()

  useEffect(()=>{
    controls.start({ width: `${pct}%`, transition: { duration: 0.6, ease: 'easeInOut' } })
  },[pct, controls])

  return (
    <div className="w-24 h-4 bg-white/10 rounded-full overflow-hidden">
      <motion.div animate={controls} style={{height:'100%', background:'linear-gradient(90deg,#fbbf24,#f97316)'}} className="" />
    </div>
  )
}

export default function HotelCard({ hotel }){
  const price = hotel?.price || '$120'
  return (
    <motion.div whileHover={{ y: -5 }} className="p-3 rounded-md bg-white/4 flex items-start gap-3 shadow-sm hover:shadow-lg transition-shadow duration-200">
      <div className="w-20 h-14 bg-slate-700 rounded-md flex-shrink-0" />
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-medium">{hotel?.name || 'Hotel name'}</h4>
            <p className="text-sm text-slate-300">{hotel?.location || 'Near city center'}</p>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold" style={{color:'var(--accent)'}}>{price}</div>
            <div className="text-xs text-slate-300">/ night</div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <Stars rating={hotel?.rating || 4.2} />
          <motion.button whileTap={{ scale: 0.9 }} className="p-2 rounded-full bg-white/6">
            <Heart />
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}

function Heart(){
  const [liked, setLiked] = React.useState(false)
  return (
    <motion.span
      onClick={()=>setLiked(v=>!v)}
      animate={{ scale: liked? 1.18:1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      style={{display:'inline-block'}}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <motion.path d="M12 21s-6.716-4.35-9.172-6.354C.992 11.932 3.06 7 7.5 7c2.06 0 3.372 1.128 4.5 2.5C12.128 8.128 13.44 7 15.5 7 19.94 7 22.008 11.932 21.172 14.646 18.716 16.65 12 21 12 21z" fill={liked? '#ef4444':'#ffffff'} />
      </svg>
    </motion.span>
  )
}
