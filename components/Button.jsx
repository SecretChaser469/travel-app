import React from 'react'

export default function Button({ children, className = '', onClick, ...props }){
  function handleClick(e){
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const circle = document.createElement('span')
    const size = Math.max(rect.width, rect.height)
    circle.className = 'ripple'
    circle.style.width = circle.style.height = size + 'px'
    circle.style.left = (e.clientX - rect.left - size/2) + 'px'
    circle.style.top = (e.clientY - rect.top - size/2) + 'px'
    el.appendChild(circle)
    setTimeout(()=> circle.remove(), 600)
    if(onClick) onClick(e)
  }

  // if no explicit class passed, default to accent button
  const classes = className && className.length ? `btn-ripple ${className}` : `btn-ripple btn-accent px-3 py-2 rounded-md`

  return (
    <button {...props} onClick={handleClick} className={classes}>
      {children}
    </button>
  )
}
