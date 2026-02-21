import { motion } from 'framer-motion'

const headline = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeInOut' } }
}

export default function Hero(){
  return (
    <section className="rounded-xl overflow-hidden relative animated-gradient p-12 text-white">
      <div className="absolute inset-0 pointer-events-none">
        <svg className="w-full h-full opacity-10" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="g" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill="url(#g)" />
        </svg>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <motion.div initial="hidden" animate="visible" variants={headline}>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Design your perfect trip with AI</h1>
          <p className="mt-3 text-lg opacity-90">Fast, personalized itineraries and booking suggestions.</p>
            <div className="mt-6">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="px-6 py-3 rounded-lg text-primary cta-glow pulse-accent" style={{background: 'linear-gradient(90deg, var(--accent), #6366f1)', color:'#fff'}}>
                Get started
              </motion.button>
            </div>
        </motion.div>

        <div className="relative h-56 md:h-44 flex items-center justify-center">
          {/* floating icons */}
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute left-8 top-6 bg-white/20 p-3 rounded-full glass-card">
            ✈️
          </motion.div>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute right-16 top-12 bg-white/20 p-3 rounded-full glass-card">
            📍
          </motion.div>
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity }} className="absolute right-8 bottom-8 bg-white/20 p-3 rounded-full glass-card">
            🧳
          </motion.div>
          <div className="w-full h-full rounded-lg border border-white/10 glass-card" />
        </div>
      </div>
    </section>
  )
}
