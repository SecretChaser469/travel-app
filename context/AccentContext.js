import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'

const AccentContext = createContext(null)

export function useAccent(){ return useContext(AccentContext) }

const STORAGE_KEY = 'accent_preference'

export function AccentProvider({ children }){
  const [accent, setAccentState] = useState('#06b6d4')

  const setAccent = useCallback((value) => {
    setAccentState(value)
    try{ localStorage.setItem(STORAGE_KEY, value) }catch(e){}
    try{ document.documentElement.style.setProperty('--accent', value) }catch(e){}
  }, [])

  useEffect(()=>{
    try{
      const saved = localStorage.getItem(STORAGE_KEY)
      if(saved){ setAccentState(saved); document.documentElement.style.setProperty('--accent', saved); return }
    }catch(e){}
    // default already set in CSS; sync JS state
    try{ const computed = getComputedStyle(document.documentElement).getPropertyValue('--accent'); if(computed) setAccentState(computed.trim()) }catch(e){}
  }, [setAccent])

  return (
    <AccentContext.Provider value={{ accent, setAccent }}>
      {children}
    </AccentContext.Provider>
  )
}
