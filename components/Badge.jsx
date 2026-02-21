import React from 'react'

export default function Badge({ children, className='' }){
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-white`} style={{background:'linear-gradient(90deg,var(--accent), #6366f1)'}}>
      {children}
    </span>
  )
}
