import '../styles/globals.css'
import { AnimatePresence } from 'framer-motion'
import MainLayout from '../components/MainLayout'
import ToastProvider from '../components/ToastProvider'
import { ThemeProvider } from '../context/ThemeContext'
import { AccentProvider } from '../context/AccentContext'

export default function App({ Component, pageProps, router }){
  return (
    <AnimatePresence mode="wait" initial={true}>
      <AccentProvider>
        <ThemeProvider>
          <ToastProvider>
            <MainLayout key={router.route}>
              <Component {...pageProps} />
            </MainLayout>
          </ToastProvider>
        </ThemeProvider>
      </AccentProvider>
    </AnimatePresence>
  )
}
