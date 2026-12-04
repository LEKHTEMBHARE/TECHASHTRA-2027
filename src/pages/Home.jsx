import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { DATES, EVENT_START_ISO, TAGLINE, VENUE, PRIZE_POOL } from '../config/event'

const HomeScene = lazy(()=>import('../three/HomeScene'))

function Countdown(){
  const [parts,setParts]=useState(()=>{
    if(!EVENT_START_ISO) return null
    const diff=Math.max(0,new Date(EVENT_START_ISO).getTime()-Date.now())
    return [Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60]
  })
  useEffect(()=>{
    if(!EVENT_START_ISO)return
    const tick=()=>{const diff=Math.max(0,new Date(EVENT_START_ISO).getTime()-Date.now());setParts([Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60])}
    tick();const id=setInterval(tick,1000);return()=>clearInterval(id)
  },[])
  if(!parts)return <div className="countdown unconfirmed">DATE TO BE ANNOUNCED</div>
  return <div className="countdown" aria-label="Countdown">{[['DAYS',parts[0]],['HOURS',parts[1]],['MINS',parts[2]],['SECS',parts[3]]].map(([label,value])=><div key={label}><strong>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>
}

export default function Home({openRegistration}){
  const [hint,setHint]=useState(()=>localStorage.getItem('envision-3d-hint')!=='dismissed')
  const dismiss=()=>{localStorage.setItem('envision-3d-hint','dismissed');setHint(false)}
  return <section className="home-hero page-shell">
    <div className="home-beams" aria-hidden="true"/>
    <div className="hero-copy-cosmic"><span className="presentation">{DATES} • {VENUE.toUpperCase()}</span><h1>TECHALFA<br/>2.0 <sup>2027</sup></h1><p>{TAGLINE}</p><Countdown/><button className="gold-button" onClick={openRegistration}>REGISTER NOW <ArrowRight/></button><div className="stat-chips"><span>3 DAYS</span><span>WORKSHOPS</span><span>24-HOUR HACKATHON</span><span>₹{PRIZE_POOL.toLocaleString('en-IN')} <small>Prize Pool</small></span></div></div>
    <div className="hero-object" aria-label="Interactive ENVISION 3D object"><Suspense fallback={<div className="object-fallback"><span>ENVISION CORE</span></div>}><HomeScene/></Suspense></div>
    {hint&&<button className="discovery-hint" onClick={dismiss}><Sparkles/><span><strong>INTERACTIVE 3D</strong><small>Move your cursor, the core follows</small></span><b>Got it</b></button>}
  </section>
}
