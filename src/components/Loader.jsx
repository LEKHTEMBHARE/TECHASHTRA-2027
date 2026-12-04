import { useEffect, useState } from 'react'

export default function Loader() {
  const [visible,setVisible]=useState(()=>sessionStorage.getItem('envision-loader')!== 'seen')
  const [progress,setProgress]=useState(0)
  useEffect(()=>{
    if(!visible) return
    let value=0
    const timer=setInterval(()=>{
      value=Math.min(100,value+3)
      setProgress(value)
      if(value===100){clearInterval(timer);setTimeout(()=>{sessionStorage.setItem('envision-loader','seen');setVisible(false)},550)}
    },65)
    return()=>clearInterval(timer)
  },[visible])
  if(!visible) return null
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    return <div className="intro-loader reduced-loader"><p>TECHALFA 2.0 • INITIALIZING</p><div className="loader-track"><span style={{width:`${progress}%`}}/></div><strong>{progress}% COMPLETE</strong></div>
  }
  return <div className="intro-loader" aria-live="polite"><button className="loader-skip" onClick={()=>{sessionStorage.setItem('envision-loader','seen');setVisible(false)}}>SKIP</button><div className="loader-point"/><div className="loader-ring"><span>TA</span></div><p>TECHALFA 2.0 • INITIALIZING</p><div className="loader-track"><span style={{width:`${progress}%`}}/></div><strong>{String(progress).padStart(2,'0')}% COMPLETE</strong></div>
}
