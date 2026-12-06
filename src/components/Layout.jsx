import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { House, Info, Handshake, Images, Users, Mail, Bot, Camera, Play, Link, Share2, Globe2, X, Send, Menu, Maximize2, Minimize2 } from 'lucide-react'
import { socialLinks } from '../config/social'
import { EVENT_YEAR, FEST_NAME, ORGANIZER_SHORT, TAGLINE, VENUE } from '../config/event'

const links = [
  [ '/', 'Home', House ], ['/about','About',Info], ['/sponsors','Sponsors',Handshake],
  ['/gallery','Gallery',Images], ['/team','Team',Users], ['/contact','Contact',Mail],
]

export function ChatPanel({ close }) {
  const [messages,setMessages] = useState([{role:'assistant',text:`Welcome to ${FEST_NAME}. Ask me about workshops, ENVISION, registration, venue, or prize pool.`}])
  const [input,setInput] = useState('')
  const send = async (text) => {
    const question=text||input.trim(); if(!question) return
    setMessages(v=>[...v,{role:'user',text:question}]); setInput('')
    try {
      const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:question})})
      const data=await res.json()
      setMessages(v=>[...v,{role:'assistant',text:data.answer||'To Be Announced — contact the coordinator.'}])
    } catch {
      setMessages(v=>[...v,{role:'assistant',text:'To Be Announced — contact the coordinator.'}])
    }
  }
  return <div className="chat-panel" role="dialog" aria-label="TechAlfa 2.0 chat"><div className="chat-head"><span><img src="/assets/techalfa-mark.png" alt=""/> TECHALFA GUIDE</span><button onClick={close} aria-label="Close chat"><X/></button></div><div className="chat-messages">{messages.map((m,i)=><p className={m.role} key={i}>{m.text}</p>)}</div><div className="suggestions">{['How to register?','Schedule','Prize pool'].map(s=><button key={s} onClick={()=>send(s)}>{s}</button>)}</div><form className="chat-form" onSubmit={e=>{e.preventDefault();send()}}><input aria-label="Chat message" value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask ENVISION…"/><button aria-label="Send message"><Send size={17}/></button></form></div>
}

export default function Layout({ children }) {
  const [chat,setChat] = useState(false)
  const [menu,setMenu] = useState(false)
  const [fullscreen,setFullscreen] = useState(false)
  const navigate=useNavigate()
  const toggleFullscreen=async()=>{if(!document.fullscreenElement){await document.documentElement.requestFullscreen?.();setFullscreen(true)}else{await document.exitFullscreen?.();setFullscreen(false)}}
  return (
    <div className="cosmic-shell">
      <div className="cosmos-bg" aria-hidden="true"><div className="nebula"/><div className="dust"/></div>
      <header className="topbar">
        <NavLink className="brand-cosmic" to="/" aria-label="TechAlfa 2.0 home"><img className="brand-mark" src="/assets/techalfa-mark.png" alt=""/><span>TECHALFA 2.0<small>{TAGLINE}</small></span></NavLink>
        <nav className="top-links" aria-label="Primary navigation"><button onClick={()=>navigate('/workshop')}>WORKSHOP</button><button onClick={()=>navigate('/events')}>ENVISION</button></nav>
        <button className="fullscreen-button" onClick={toggleFullscreen} aria-label={fullscreen?'Exit fullscreen':'Enter fullscreen'}>{fullscreen?<Minimize2/>:<Maximize2/>}</button>
        <button className="mobile-menu" onClick={()=>setMenu(v=>!v)} aria-label="Toggle menu" aria-expanded={menu}><Menu/></button>
      </header>
      {menu&&<div className="mobile-menu-panel">{links.map(([path,label])=> <button key={path} onClick={()=>{setMenu(false);navigate(path)}}>{label}</button>)}<button onClick={()=>{setMenu(false);navigate('/workshop')}}>WORKSHOP</button><button onClick={()=>{setMenu(false);navigate('/events')}}>ENVISION</button></div>}
      <aside className="left-dock" aria-label="Page navigation">{links.map(([path,label,Icon])=><NavLink key={path} to={path} aria-label={label}><span className="dock-icon"><Icon/></span><span className="dock-label">{label}</span></NavLink>)}</aside>
      <aside className="right-dock" aria-label="Social and chat links">
        <button className="chat-orb" onClick={()=>setChat(v=>!v)} aria-label="Open TechAlfa 2.0 chat"><Bot/></button>
        <div className="social-stack">
          <a href={socialLinks.instagram} aria-label="Instagram"><Camera/></a><a href={socialLinks.youtube} aria-label="YouTube"><Play/></a><a href={socialLinks.linkedin} aria-label="LinkedIn"><Link/></a><a href={socialLinks.facebook} aria-label="Facebook"><Share2/></a><a href={socialLinks.community} aria-label="Community website"><Globe2/></a>
        </div>
      </aside>
      {chat&&<ChatPanel close={()=>setChat(false)}/>}
      <main className="page-main">{children}</main>
      <footer className="cosmic-footer"><img src="/assets/techalfa-mark.png" alt=""/><span>© {EVENT_YEAR} TechAlfa 2.0 • {VENUE} • Organized by {ORGANIZER_SHORT}</span></footer>
    </div>
  )
}

