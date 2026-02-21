import React from 'react'

export default function Input(props){
  return (
    <input {...props} className={`w-full px-3 py-2 rounded-md bg-white/5 border border-white/6 input-focus ${props.className || ''}`} />
  )
}
