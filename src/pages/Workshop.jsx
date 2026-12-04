import { useEffect, useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { DATES, WORKSHOP_TOPICS, getWorkshopPrice, VENUE } from '../config/event'

export default function Workshop({openRegistration}){
  const [active,setActive]=useState(0)
  const [flipped,setFlipped]=useState(false)
  const price=getWorkshopPrice()
  const items=[
    {name:'Workshop Overview',tag:'TECHALFA 2.0',description:`Dates: ${DATES}. Workshops run for 8 hours per day. Speakers and session timings: To Be Announced.`},
    ...WORKSHOP_TOPICS.map(topic=>({name:topic,tag:'WORKSHOP TRACK',description:`A practical workshop focused on ${topic}. Detailed session plan: To Be Announced.`}))
  ]
  useEffect(()=>{const key=e=>{if(e.key==='ArrowRight')setActive(v=>Math.min(items.length-1,v+1));if(e.key==='ArrowLeft')setActive(v=>Math.max(0,v-1))};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[items.length])
  const item=items[active]
  return <div className="inner-page events-page"><section className="event-carousel"><aside className="event-list"><span>WORKSHOPS</span>{items.map((e,i)=><button className={active===i?'active':''} key={e.name} onClick={()=>{setActive(i);setFlipped(false)}}><b>{String(i+1).padStart(2,'0')}</b> {e.name.toUpperCase()}</button>)}</aside><article className="event-center"><span className="event-number">{String(active+1).padStart(2,'0')}</span><div className="event-card-wrap"><button className={`event-card ${flipped?'flipped':''}`} onClick={()=>setFlipped(v=>!v)} aria-label="Flip workshop card"><div className="event-card-face front"><small>{item.tag}</small><h1>{item.name}</h1><div className="domain-orbit"><span>{active===0?'TECHALFA':String(active).padStart(2,'0')}</span></div><footer><span>{DATES}</span><RotateCcw/> TAP CARD TO READ</footer></div><div className="event-card-face back"><small>{item.tag}</small><h2>{active===0?'Workshop Details':'Session Overview'}</h2><p>{item.description}</p><ul><li>{price===899?'Early Bird ₹899':'Regular ₹1,000'}</li><li>Speakers: To Be Announced</li><li>Timings: To Be Announced</li></ul></div></button></div></article><aside className="event-facts"><span>QUICK FACTS</span><div><b>DATES</b><strong>29–30 JAN 2027</strong></div><div><b>DAILY DURATION</b><strong>8 HOURS / DAY</strong></div><div><b>ACTIVE FEE</b><strong>₹{price}</strong></div>  <div><b>VENUE</b><strong>{VENUE.toUpperCase()}</strong></div><button className="gold-button" onClick={openRegistration}>REGISTER <ArrowRight/></button></aside><div className="event-dots">{items.map((e,i)=><button aria-label={`View ${e.name}`} className={i===active?'active':''} key={e.name} onClick={()=>setActive(i)}/>)}</div></section></div>
}
