import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'

const ThemeContext = createContext(null)

export function useTheme(){ return useContext(ThemeContext) }

const STORAGE_KEY = 'theme_preference'

export function ThemeProvider({ children }){
  const [theme, setTheme] = useState('light')

  // toggle function
  const toggleTheme = useCallback(() => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark'
      try{ localStorage.setItem(STORAGE_KEY, next) }catch(e){}
      if(next === 'dark') document.documentElement.classList.add('dark')
      else document.documentElement.classList.remove('dark')
      return next
    })
  }, [])

  // on mount, read preference (localStorage or system)
  useEffect(()=>{
    try{
      const saved = localStorage.getItem(STORAGE_KEY)
      if(saved === 'dark' || saved === 'light'){
        setTheme(saved)
        if(saved === 'dark') document.documentElement.classList.add('dark')
        else document.documentElement.classList.remove('dark')
        return
      }
    }catch(e){ }

    // no saved preference — use system
    const prefersDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    if(prefersDark){ setTheme('dark'); document.documentElement.classList.add('dark') }
    else { setTheme('light'); document.documentElement.classList.remove('dark') }
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
