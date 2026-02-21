import React, { useState } from 'react'
import { useAccent } from '../context/AccentContext'
import { useToasts } from './ToastProvider'

const PRESETS = ['#06b6d4','#7c3aed','#f97316','#ef4444','#10b981']

export default function AccentPicker(){
  const { accent, setAccent } = useAccent()
  const { addToast } = useToasts()
  const [custom, setCustom] = useState('')

  function pick(color){
    setAccent(color)
    addToast('Accent color saved')
  }

  function applyCustom(){
    if(!custom) return
    setAccent(custom)
    addToast('Accent color saved')
    setCustom('')
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        {PRESETS.map(c=> (
          <button key={c} onClick={()=>pick(c)} aria-label={c} className={`w-8 h-8 rounded-full`} style={{background:c, boxShadow: c === accent ? '0 6px 18px rgba(0,0,0,0.18)':''}} />
        ))}
      </div>

      <div className="mt-3 flex gap-2 items-center">
        <input value={custom} onChange={e=>setCustom(e.target.value)} placeholder="#RRGGBB" className="px-2 py-1 rounded-md bg-white/5 border border-white/6" />
        <button onClick={applyCustom} className="px-3 py-1 rounded-md bg-indigo-600 text-white">Apply</button>
      </div>
    </div>
  )
}
