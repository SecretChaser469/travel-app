import React, { useEffect, useState } from 'react'

function easeInOut(t){
  return t<0.5 ? 2*t*t : -1 + (4-2*t)*t
}

export default function AnimatedCounter({ value = 0, duration = 0.9, format }){
  const [display, setDisplay] = useState(0)

  useEffect(()=>{
    let raf = null
    const start = performance.now()
    const from = display
    function tick(now){
      const elapsed = now - start
      const t = Math.min(1, elapsed / (duration * 1000))
      const eased = easeInOut(t)
      const current = Math.round(from + (value - from) * eased)
      setDisplay(current)
      if(t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return ()=> raf && cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <div className="text-3xl font-semibold">
      {format ? format(display) : display}
    </div>
  )
}
