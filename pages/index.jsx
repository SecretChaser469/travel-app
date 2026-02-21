import Hero from '../components/Hero'
import { motion } from 'framer-motion'

export default function Home(){
  return (
    <div className="space-y-8">
      <Hero />

      <section>
        <motion.h2 initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.4}} className="text-2xl font-semibold">Your trips</motion.h2>
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.15}} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 glass-card rounded-lg animate-fade-up anim-delay" style={{animationDelay:'0s'}}>Trip card 1</div>
          <div className="p-4 glass-card rounded-lg animate-fade-up anim-delay" style={{animationDelay:'0.08s'}}>Trip card 2</div>
          <div className="p-4 glass-card rounded-lg animate-fade-up anim-delay" style={{animationDelay:'0.16s'}}>Trip card 3</div>
        </motion.div>
      </section>
    </div>
  )
}
