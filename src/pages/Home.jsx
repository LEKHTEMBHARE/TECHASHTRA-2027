import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { DATES, EVENT_START_ISO, TAGLINE, VENUE, PRIZE_POOL } from '../config/event'

const HomeScene = lazy(() => import('../three/HomeScene'))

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
  return <div className="countdown" aria-label="Countdown">{[['DAYS',parts[0]],['HOURS',parts[1]],['MINS',parts[2]],['SECS',parts[3]]].map(([label,value])=><div key={label}><strong key={`${label}-${value}`}>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>
}

export default function Home({openRegistration}){
  const [hint,setHint]=useState(()=>localStorage.getItem('envision-3d-hint')!=='dismissed')
  const [reducedMotion,setReducedMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [assembled,setAssembled]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [webglFailed,setWebglFailed]=useState(false)
  const [heroVisible,setHeroVisible]=useState(true)
  const [tabVisible,setTabVisible]=useState(()=>!document.hidden)
  const heroRef=useRef(null)
  const titleRef=useRef(null)
  const onHeroReveal=useCallback(()=>setAssembled(true),[])
  const onWebGLFailure=useCallback(()=>{setWebglFailed(true);setAssembled(true)},[])
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>{setReducedMotion(preference.matches);if(!webglFailed)setAssembled(preference.matches)}
    preference.addEventListener?.('change',update)
    return()=>preference.removeEventListener?.('change',update)
  },[webglFailed])
  useEffect(()=>{
    const hero=heroRef.current
    const observer=hero&&'IntersectionObserver'in window?new IntersectionObserver(([entry])=>setHeroVisible(entry.isIntersecting),{threshold:0.01}):null
    if(observer&&hero)observer.observe(hero)
    const updateVisibility=()=>setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange',updateVisibility)
    return()=>{observer?.disconnect();document.removeEventListener('visibilitychange',updateVisibility)}
  },[])
  const dismiss=()=>{localStorage.setItem('envision-3d-hint','dismissed');setHint(false)}
  return <section ref={heroRef} className={`home-hero page-shell ${assembled?'is-assembled':''} ${webglFailed?'webgl-failed':''} ${reducedMotion?'static-fallback':''}`}>
    <div className="home-beams" aria-hidden="true"/>
    <div className="hero-copy-cosmic"><span className="presentation">{DATES.toUpperCase()} • {VENUE.toUpperCase()}</span><h1 className="visually-hidden">TECHALFA 2.0 2027</h1><div ref={titleRef} className="hero-title-source" aria-hidden="true"><span>TECHALFA</span><span>2.0 <sup>2027</sup></span></div><p>{TAGLINE}</p><Countdown/><button className="gold-button" onClick={openRegistration}>REGISTER NOW <ArrowRight/></button><div className="stat-chips"><span>3 DAYS</span><span>WORKSHOPS</span><span>24-HOUR HACKATHON</span><span>₹{PRIZE_POOL.toLocaleString('en-IN')} <small>Prize Pool</small></span></div></div>
    <div className="hero-object" aria-label="Interactive 3D point-cloud laptop"><Suspense fallback={<div className="object-fallback" aria-label="Static dotted laptop artwork"/>}><HomeScene titleRef={titleRef} onHeroReveal={onHeroReveal} onHeroReady={onHeroReveal} onWebGLFailure={onWebGLFailure} reducedMotion={reducedMotion} active={heroVisible&&tabVisible}/></Suspense><div className="hero-podium-ring" aria-hidden="true"/></div>
    {hint&&<button className="discovery-hint" onClick={dismiss}><Sparkles/><span><strong>INTERACTIVE 3D</strong><small>Move your mouse, the object follows</small></span><b>Got it</b></button>}
  </section>
}
