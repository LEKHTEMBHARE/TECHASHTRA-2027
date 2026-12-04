import { lazy, Suspense, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Layout from './components/Layout'
import Loader from './components/Loader'
import Home from './pages/Home'
import About from './pages/About'
import Sponsors from './pages/Sponsors'
import Gallery from './pages/Gallery'
import Team from './pages/Team'
import Contact from './pages/Contact'
import Events from './pages/Events'
import Workshop from './pages/Workshop'
import './App.css'
import './index.css'

const RegistrationModal = lazy(() => import('./components/RegistrationModal'))
const RegistrationChooser = lazy(() => import('./components/RegistrationChooser'))
const WorkshopRegistrationModal = lazy(() => import('./components/WorkshopRegistrationModal'))

function RoutedPages({ openRegistration }) {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} initial={{ opacity:0, filter:'blur(8px)', y:12 }} animate={{ opacity:1, filter:'blur(0px)', y:0 }} exit={{ opacity:0, filter:'blur(10px)' }} transition={{ duration:.42 }}>
        <Routes location={location}>
          <Route path="/" element={<Home openRegistration={openRegistration}/>} />
          <Route path="/about" element={<About openRegistration={openRegistration}/>} />
          <Route path="/sponsors" element={<Sponsors openRegistration={openRegistration}/>} />
          <Route path="/gallery" element={<Gallery/>} />
          <Route path="/team" element={<Team/>} />
          <Route path="/contact" element={<Contact/>} />
          <Route path="/events" element={<Events openRegistration={openRegistration}/>} />
          <Route path="/workshop" element={<Workshop openRegistration={openRegistration}/>} />
          <Route path="*" element={<Home openRegistration={openRegistration}/>} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  const [registration, setRegistration] = useState(null)
  return (
    <BrowserRouter>
      <Loader/>
      <Layout openRegistration={() => setRegistration('chooser')}>
        <RoutedPages openRegistration={() => setRegistration(true)}/>
      </Layout>
      {registration==='chooser'&&<Suspense fallback={<div className="registration-loading">Opening registry…</div>}><RegistrationChooser close={()=>setRegistration(null)} choose={setRegistration}/></Suspense>}
      {registration==='envision' && <Suspense fallback={<div className="registration-loading">Opening registry…</div>}><RegistrationModal close={() => setRegistration(null)}/></Suspense>}
      {registration==='workshop'&&<Suspense fallback={<div className="registration-loading">Opening workshop registry…</div>}><WorkshopRegistrationModal close={()=>setRegistration(null)}/></Suspense>}
    </BrowserRouter>
  )
}
