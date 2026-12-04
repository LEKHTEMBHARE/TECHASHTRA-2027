import { useState } from 'react'
import { Send } from 'lucide-react'
import { VENUE } from '../config/event'

export default function Contact(){
  const [status,setStatus]=useState('')
  const submit=async e=>{
    e.preventDefault()
    setStatus('Sending…')
    const form=new FormData(e.currentTarget)
    try{
      const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(form.entries()))})
      setStatus(res.ok?'Message sent successfully.':'Unable to send. Please try again.')
    }catch{
      setStatus('Unable to send. Please try again.')
    }
  }
  return <div className="inner-page contact-page">
    <section className="parchment-banner"><div className="banner-rod"/><span>OFFICIAL COMMUNICATION</span><h1>CONTACT US</h1><p>Have a question, an idea, or something exciting to discuss? We'd love to hear from you.</p></section>
    <section className="contact-grid">
      <form className="glass-card contact-form" onSubmit={submit}>
        <span className="eyebrow-cosmic">REGISTRY</span><h2>Send a Message</h2>
        <div className="field-row"><label>Name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label></div>
        <label>Subject<input name="subject" required/></label>
        <label>Message<textarea name="message" rows={6} required/></label>
        <button className="gold-button" disabled={status==='Sending…'}>{status==='Sending…'?'SENDING…':'SEND'} <Send/></button>
        {status&&<p role="status">{status}</p>}
      </form>
      <aside className="glass-card location-card">
        <span className="eyebrow-cosmic">OUR LOCATION</span><h2>Venue</h2><p>{VENUE}</p>
        <div className="map-placeholder">MAP TO BE ANNOUNCED</div>
        <h3>Event Coordinator</h3><strong>Lekh Tembhare</strong>
        <a href="tel:+918766787283">8766787283</a><a href="mailto:lekhtembhare@gmail.com">lekhtembhare@gmail.com</a>
      </aside>
    </section>
  </div>
}
