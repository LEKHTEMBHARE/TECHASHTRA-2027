import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Check } from 'lucide-react'
import { WORKSHOP_TOPICS, getWorkshopPrice } from '../config/event'

const blank={name:'',email:'',phone:'',college:'',branch:'',academicYear:'',workshop:WORKSHOP_TOPICS[0],transactionId:'',termsAccepted:false}

export default function WorkshopRegistrationModal({close}) {
  const [data,setData]=useState(blank)
  const [errors,setErrors]=useState({})
  const [loading,setLoading]=useState(false)
  const [success,setSuccess]=useState(null)
  const [discard,setDiscard]=useState(false)
  const price=getWorkshopPrice()
  const update=e=>{const {name,value,type,checked}=e.target;setData(v=>({...v,[name]:type==='checkbox'?checked:value}))}
  const submit=async e=>{
    e.preventDefault()
    const next={}
    if(!data.name.trim())next.name='Full name is required.'
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))next.email='Enter a valid email address.'
    if(!/^[6-9]\d{9}$/.test(data.phone))next.phone='Enter a valid 10-digit Indian mobile number.'
    if(!data.college.trim())next.college='College name is required.'
    if(!data.branch.trim())next.branch='Branch is required.'
    if(!data.academicYear.trim())next.academicYear='Academic year is required.'
    if(!/^[A-Za-z0-9]{8,25}$/.test(data.transactionId))next.transactionId='UTR must contain 8–25 alphanumeric characters.'
    if(!data.termsAccepted)next.termsAccepted='Please accept the Terms and Conditions.'
    setErrors(next)
    if(Object.keys(next).length)return
    setLoading(true)
    try{
      const res=await fetch('/api/registrations/workshop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,fee:price})})
      const result=await res.json()
      if(!res.ok)throw new Error(result.error||'Registration could not be completed.')
      setSuccess(result.summary||result)
    }catch(error){setErrors({api:error.message})}finally{setLoading(false)}
  }
  const closeModal=()=>{if(success||!Object.values(data).some(v=>typeof v==='string'?v.trim():v))close();else setDiscard(true)}
  return <motion.div className="registration-backdrop" role="presentation" initial={{opacity:0}} animate={{opacity:1}}><motion.div className="registration-modal" role="dialog" aria-modal="true" aria-labelledby="workshop-registration-title">
    <button className="modal-close" onClick={closeModal} aria-label="Close workshop registration"><X/></button>
    {success?<div className="success-state"><span className="success-ring"><Check/></span><h2>Workshop Registration Successful 🎉</h2><div className="success-id"><span>Registration ID</span><strong>{success.registrationId}</strong></div><p>Status: Payment Verification Pending</p><button className="gold-button" onClick={close}>Return to Website</button></div>:<>
      <div className="modal-head"><img className="registration-brand-mark" src="/assets/techalfa-mark.png" alt="TechAlfa globe"/><span className="eyebrow">TECHALFA 2.0 · WORKSHOP</span><h2 id="workshop-registration-title">Workshop Registration</h2></div>
      <div className="workshop-price"><strong>₹{price}</strong><span>{price===899?'EARLY BIRD':'REGULAR'} · Active price</span></div>
      <form onSubmit={submit}>
        <div className="form-grid">{[['name','Full Name','text'],['email','Email','email'],['phone','Contact Number','tel'],['college','College Name','text'],['branch','Branch','text'],['academicYear','Academic Year','text']].map(([name,label,type])=><label className="form-field" key={name}><span>{label}</span><input name={name} type={type} value={data[name]} onChange={update}/>{errors[name]&&<small role="alert">{errors[name]}</small>}</label>)}</div>
        <label className="form-field"><span>Selected Workshop</span><select name="workshop" value={data.workshop} onChange={update}>{WORKSHOP_TOPICS.map(topic=><option key={topic}>{topic}</option>)}</select></label>
        <div className="payment-layout"><div className="qr-panel"><img src="/assets/workshop-payment-qr.png" alt="Workshop payment QR code" onError={e=>{e.currentTarget.style.display='none';e.currentTarget.nextElementSibling.style.display='grid'}}/><div className="qr-placeholder" hidden><strong>WORKSHOP PAYMENT QR</strong><span>Organizer QR to be supplied.</span></div></div><label className="form-field"><span>Transaction ID / UTR</span><input name="transactionId" value={data.transactionId} onChange={update} minLength={8} maxLength={25}/>{errors.transactionId&&<small role="alert">{errors.transactionId}</small>}</label></div>
        <label className="consent"><input type="checkbox" name="termsAccepted" checked={data.termsAccepted} onChange={update}/> I accept the Terms and Conditions.</label>{errors.termsAccepted&&<small role="alert">{errors.termsAccepted}</small>}
        {errors.api&&<p role="alert" className="error-text">{errors.api}</p>}
        <div className="modal-actions"><button className="btn gold-button" disabled={loading}>{loading?'Submitting…':'Submit Registration'}</button></div>
      </form>
    </>}
    {discard&&<div className="nested-modal"><div className="terms-modal" role="alertdialog"><h2>Discard progress?</h2><p>Your workshop entries will be discarded.</p><div className="modal-actions"><button className="btn secondary" onClick={()=>setDiscard(false)}>Keep Editing</button><button className="btn" onClick={close}>Discard</button></div></div></div>}
  </motion.div></motion.div>
}
