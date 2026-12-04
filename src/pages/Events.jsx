import { useEffect, useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { domains, schedule } from '../data/content'
import { PRIZE_POOL, HACKATHON_FEE, HACKATHON_TEAM_MIN, HACKATHON_TEAM_MAX, HACKATHON_EXPECTED_TEAMS, PRIZE_SPLIT, VENUE } from '../config/event'

const eventItems=[
  {name:'ENVISION OVERVIEW',tag:'FLAGSHIP 24-HOUR HACKATHON',description:'A two-round student hackathon to build practical solutions across six challenge domains.'},
  ...domains.map(d=>({...d,name:d.name,tag:d.tag,description:d.description})),
  {name:'Prizes',tag:'PODIUM',description:'Prize distribution for the top five ENVISION teams.',icon:'PRIZES'},
]

export default function Events({openRegistration}){
  const [active,setActive]=useState(0)
  const [flipped,setFlipped]=useState(false)
  const [day,setDay]=useState('day1')
  useEffect(()=>{
    const key=e=>{
      if(e.key==='ArrowRight'){setActive(v=>Math.min(eventItems.length-1,v+1));setFlipped(false)}
      if(e.key==='ArrowLeft'){setActive(v=>Math.max(0,v-1));setFlipped(false)}
    }
    window.addEventListener('keydown',key)
    return()=>window.removeEventListener('keydown',key)
  },[])
  const item=eventItems[active]
  return <div className="inner-page events-page">
    <section className="event-carousel">
      <aside className="event-list"><span>ENVISION EVENTS</span>{eventItems.map((e,i)=><button className={active===i?'active':''} key={e.name} onClick={()=>{setActive(i);setFlipped(false)}}><b>{String(i+1).padStart(2,'0')}</b> {i===0?'ENVISION OVERVIEW':e.name.toUpperCase()}</button>)}</aside>
      <article className="event-center">
        <span className="event-number">{String(active+1).padStart(2,'0')}</span>
        <div className="event-card-wrap"><button className={`event-card ${flipped?'flipped':''}`} onClick={()=>setFlipped(v=>!v)} aria-label="Flip ENVISION card">
          <div className="event-card-face front"><small>{item.tag}</small><h1>{item.name}</h1><div className="domain-orbit"><span>{active===0?'ENVISION':item.icon}</span></div><footer><span>ENVISION 2027</span><RotateCcw/> TAP CARD TO READ</footer></div>
          <div className="event-card-face back"><small>{item.tag}</small>
            {item.name==='Prizes'?<><h2>Prize Podium</h2>{PRIZE_SPLIT.map((prize,index)=><p key={prize}><strong>{index+1}{index===0?'st':index===1?'nd':index===2?'rd':'th'}</strong> ₹{prize.toLocaleString('en-IN')}</p>)}</>:<>
              <h2>{active===0?'Challenge Overview':'Problem Tracks'}</h2><p>{item.description}</p>
              {active===0?<ul><li>Prize Pool ₹{PRIZE_POOL.toLocaleString('en-IN')}</li><li>Fee ₹{HACKATHON_FEE.toLocaleString('en-IN')}/team</li><li>Team {HACKATHON_TEAM_MIN}–{HACKATHON_TEAM_MAX} · Students</li><li>{HACKATHON_EXPECTED_TEAMS} expected teams</li><li>Top 40% advance to Round 2</li></ul>:<ul><li>Interdisciplinary solution</li><li>Working prototype</li><li>Innovation and feasibility judged</li></ul>}
            </>}
          </div>
        </button></div>
      </article>
      <aside className="event-facts"><span>QUICK FACTS</span><div><b>PRIZE POOL</b><strong>₹{PRIZE_POOL.toLocaleString('en-IN')}</strong></div><div><b>FEE</b><strong>₹{HACKATHON_FEE}/ TEAM</strong></div><div><b>TEAM</b><strong>{HACKATHON_TEAM_MIN}–{HACKATHON_TEAM_MAX} MEMBERS</strong></div><div><b>ELIGIBILITY</b><strong>STUDENTS</strong></div><button className="gold-button" onClick={openRegistration}>REGISTER <ArrowRight/></button></aside>
      <div className="event-dots">{eventItems.map((e,i)=><button aria-label={`View ${e.name}`} className={i===active?'active':''} key={e.name} onClick={()=>setActive(i)}/>)}</div>
    </section>
    <section className="schedule-cosmic"><span className="eyebrow-cosmic">THE JOURNEY THROUGH TIME</span><h2>ENVISION <em>SCHEDULE</em></h2><div className="day-tabs"><button className={day==='day1'?'active':''} onClick={()=>setDay('day1')}>DAY 1 · 30 JAN</button><button className={day==='day2'?'active':''} onClick={()=>setDay('day2')}>DAY 2 · 31 JAN</button></div><div className="cosmic-timeline">{schedule[day].map(([time,title,note])=><article className={note?'round2':''} key={title}><time>{time}</time><div><h3>{title}</h3>{note&&<p>{note}</p>}</div></article>)}</div></section>
    <section className="journey-strip"><span className="eyebrow-cosmic">HACKATHON JOURNEY</span>{['Registration','Problem Statement','Development','Round 1','Round 2','Final','Results'].map((v,i)=><div key={v}><b>{i+1}</b><span>{v}</span></div>)}</section>
    <section className="schedule-cosmic"><span className="eyebrow-cosmic">WHY PARTICIPATE</span><h2>BUILD <em>BEYOND</em></h2><div className="vision-grid">{['Hands-on experience','Real-world problem solving','Team collaboration','Mentorship and technical exposure'].map((text,i)=><article key={text}><span>{String(i+1).padStart(2,'0')}</span><h3>{text}</h3></article>)}</div></section>
    <section className="schedule-cosmic"><span className="eyebrow-cosmic">FEST PROGRAM</span><h2>29–31 <em>JANUARY</em></h2><div className="cosmic-timeline"><article><time>29 JAN</time><div><h3>Workshops Day 1</h3></div></article><article><time>30 JAN</time><div><h3>Workshops Day 2 + ENVISION Hackathon Begins</h3></div></article><article><time>31 JAN</time><div><h3>ENVISION Hackathon Concludes</h3></div></article></div></section>
    <section className="schedule-cosmic"><span className="eyebrow-cosmic">FAQ</span><h2>KNOWN <em>QUESTIONS</em></h2><div className="cosmic-timeline">{[['Team size',`${HACKATHON_TEAM_MIN}–${HACKATHON_TEAM_MAX} members; the team leader counts.`],['Registration fee',`₹${HACKATHON_FEE} per team.`],['Venue',VENUE],['Food','Food and refreshments will be arranged for participants. Detailed menu: To Be Announced.'],['Certificates','To Be Announced.'],['Refund policy','To Be Announced.']].map(([q,a])=><article key={q}><time>{q}</time><div><h3>{a}</h3></div></article>)}</div></section>
  </div>
}
