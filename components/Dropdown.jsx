import React from 'react'
import { motion } from 'framer-motion'

export default function Dropdown({ label, children }){
  const [open, setOpen] = React.useState(false)
  return (
    <div className="relative inline-block text-left">
      <button onClick={()=>setOpen(o=>!o)} className="px-3 py-2 rounded-md bg-white/5">{label}</button>

      <motion.div initial={{opacity:0, y:6}} animate={open? {opacity:1,y:0}:{opacity:0,y:6}} transition={{duration:0.28}} className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg ${open? 'block':'hidden'}`}>
        <div className="py-1 bg-white/4 rounded-md">{children}</div>
      </motion.div>
    </div>
  )
}
