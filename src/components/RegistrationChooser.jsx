import { motion } from 'framer-motion'
import { X, Cpu, CalendarDays } from 'lucide-react'

export default function RegistrationChooser({ close, choose }) {
  return (
    <motion.div className="registration-backdrop" role="presentation" initial={{opacity:0}} animate={{opacity:1}}>
      <motion.div className="registration-modal chooser-modal" role="dialog" aria-modal="true" aria-labelledby="registration-chooser-title" initial={{y:24,scale:.98}} animate={{y:0,scale:1}}>
        <button className="modal-close" onClick={close} aria-label="Close registration chooser"><X/></button>
        <img className="registration-brand-mark" src="/assets/techalfa-mark.png" alt="TechAlfa globe"/>
        <span className="eyebrow">TECHALFA 2.0</span>
        <h2 id="registration-chooser-title">Choose Registration</h2>
        <div className="chooser-grid">
          <button onClick={()=>choose('workshop')}><CalendarDays/><strong>WORKSHOP REGISTRATION</strong><span>29–30 January 2027</span></button>
          <button onClick={()=>choose('envision')}><Cpu/><strong>ENVISION HACKATHON REGISTRATION</strong><span>30–31 January 2027</span></button>
        </div>
      </motion.div>
    </motion.div>
  )
}
