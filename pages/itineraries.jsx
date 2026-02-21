import React, { useState } from 'react'
import { motion } from 'framer-motion'
import ItineraryDay from '../components/ItineraryDay'
import LoadingScreen from '../components/LoadingScreen'

const sample = [
  { title: 'Day 1 — Arrival & Explore', subtitle: 'City center, museums', hotels: [ {name:'Hotel A', location:'Downtown', rating:4.4, price:'$92'}, {name:'Hotel B', location:'Riverside', rating:4.1, price:'$110'} ] },
  { title: 'Day 2 — Sightseeing', subtitle: 'Markets & landmarks', hotels: [ {name:'Hotel C', location:'Old town', rating:4.6, price:'$140'} ] },
  { title: 'Day 3 — Relax', subtitle: 'Beach day', hotels: [ {name:'Hotel D', location:'Beachfront', rating:4.8, price:'$220'} ] }
]

export default function Itineraries(){
  const [loading, setLoading] = useState(false)

  function handleGenerate(){
    setLoading(true)
    setTimeout(()=> setLoading(false), 4500)
  }

  return (
    <div className="space-y-6">
      <LoadingScreen show={loading} />

      <div className="flex items-center justify-between">
        <motion.h1 initial={{opacity:0,y:8}} whileInView={{opacity:1,y:0}} transition={{duration:0.4}} viewport={{once:true}} className="text-3xl font-bold">Itinerary</motion.h1>
        <div>
          <button onClick={handleGenerate} className={`btn-accent px-4 py-2 rounded-md`}>Generate itinerary</button>
        </div>
      </div>

      <motion.div className="grid grid-cols-1 gap-4" initial="hidden" animate="visible">
        {sample.map((d,idx)=> (
          <motion.div key={idx} initial={{opacity:0,y:12, scale:0.98}} whileInView={{opacity:1,y:0,scale:1}} viewport={{once:true}} transition={{duration:0.45}}>
            <ItineraryDay day={d} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
