import React, { createContext, useContext, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const ToastContext = createContext(null)

export function useToasts(){ return useContext(ToastContext) }

export default function ToastProvider({ children }){
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, opts={})=>{
    const id = Date.now().toString()
    setToasts(t => [...t, { id, message, ...opts }])
    if(!opts.persistent) setTimeout(()=> setToasts(t => t.filter(x=>x.id !== id)), opts.duration || 3500)
  },[])

  const removeToast = useCallback((id)=> setToasts(t => t.filter(x=>x.id !== id)),[])

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}

      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} initial={{opacity:0, x:24}} animate={{opacity:1, x:0}} exit={{opacity:0, x:24}} className="toast p-3 rounded-md text-white flex items-start gap-4" style={{borderLeft: '4px solid var(--accent)'}}>
              <div className="flex-1 text-sm">{t.message}</div>
              <button onClick={()=> removeToast(t.id)} className="text-slate-300 ml-4">✕</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
