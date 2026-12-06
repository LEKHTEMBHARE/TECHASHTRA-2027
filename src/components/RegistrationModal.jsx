import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Copy, Download, Plus, Trash2, X } from 'lucide-react'

const draftKey = 'envision-registration-draft-v1'
const blankMember = () => ({ name:'', email:'', phone:'' })
const blankForm = () => ({
  leader:{ name:'', email:'', college:'', branch:'', phone:'', address:'' },
  teamName:'',
  members:[],
  transactionId:'',
  termsAccepted:false,
})
const stepNames = ['Team Leader', 'Team Details', 'Members', 'Payment', 'Review']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[6-9]\d{9}$/
const utrPattern = /^[A-Za-z0-9]{8,25}$/

function readDraft() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(draftKey) || 'null')
    if (saved?.data?.leader && Array.isArray(saved.data.members)) {
      const empty = blankForm()
      const leader = Object.fromEntries(Object.keys(empty.leader).map(key => [
        key,
        typeof saved.data.leader[key] === 'string' ? saved.data.leader[key] : '',
      ]))
      const members = saved.data.members.slice(0, 4).map(member => ({
        name:typeof member?.name === 'string' ? member.name : '',
        email:typeof member?.email === 'string' ? member.email : '',
        phone:typeof member?.phone === 'string' ? member.phone : '',
      }))
      return {
        data:{
          ...empty,
          leader,
          teamName:typeof saved.data.teamName === 'string' ? saved.data.teamName : '',
          members:members.length ? members : [blankMember()],
          transactionId:typeof saved.data.transactionId === 'string' ? saved.data.transactionId : '',
          termsAccepted:saved.data.termsAccepted === true,
        },
        step:Math.min(5, Math.max(1, Number.isInteger(saved.step) ? saved.step : 1)),
      }
    }
  } catch {
    try { window.localStorage.removeItem(draftKey) } catch { /* Storage may be disabled by the browser. */ }
  }
  return { data:blankForm(), step:1 }
}

function hasFormInput(data) {
  return Boolean(
    data.teamName.trim()
    || Object.values(data.leader).some(value => value.trim())
    || data.members.some(member => Object.values(member).some(value => value.trim()))
    || data.transactionId.trim()
    || data.termsAccepted,
  )
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
  })[char])
}

function removeSavedDraft() {
  try {
    window.localStorage.removeItem(draftKey)
  } catch (error) {
    console.error('Unable to clear registration draft:', error)
  }
}

function FormField({ errors, name, label, value, onChange, type='text', errorKey=name, ...props }) {
  const error = errors[errorKey]
  return (
    <label className="form-field" data-field={errorKey}>
      <span>{label}</span>
      <input name={name} type={type} value={value || ''} onChange={onChange} aria-invalid={Boolean(error)} aria-describedby={error ? `${errorKey}-error` : undefined} {...props}/>
      {error && <small id={`${errorKey}-error`} role="alert">{error}</small>}
    </label>
  )
}

export default function RegistrationModal({ close }) {
  const [savedDraft] = useState(readDraft)
  const [step,setStep] = useState(savedDraft.step)
  const [data,setData] = useState(savedDraft.data)
  const [errors,setErrors] = useState({})
  const [apiError,setApiError] = useState('')
  const [loading,setLoading] = useState(false)
  const [success,setSuccess] = useState(null)
  const [termsOpen,setTermsOpen] = useState(false)
  const [confirmDiscard,setConfirmDiscard] = useState(false)
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const termsCloseRef = useRef(null)
  const discardKeepRef = useRef(null)
  const submissionLock = useRef(false)

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [])

  useEffect(() => {
    if (termsOpen) termsCloseRef.current?.focus()
    else if (confirmDiscard) discardKeepRef.current?.focus()
  }, [termsOpen,confirmDiscard])

  useEffect(() => {
    if (success) return
    try {
      if (hasFormInput(data) || step > 1) window.localStorage.setItem(draftKey, JSON.stringify({ data, step }))
      else window.localStorage.removeItem(draftKey)
    } catch (error) {
      console.error('Unable to save registration draft:', error)
    }
  }, [data, step, success])

  const updateLeader = (event) => {
    const { name, value } = event.target
    setData(current => ({ ...current, leader:{ ...current.leader, [name]:value } }))
    setErrors(current => ({ ...current, [`leader.${name}`]:undefined }))
  }

  const updateMember = (index, event) => {
    const { name, value } = event.target
    setData(current => ({
      ...current,
      members:current.members.map((member, memberIndex) => memberIndex === index
        ? { ...member, [name]:value }
        : member),
    }))
    setErrors(current => ({ ...current, [`members.${index}.${name}`]:undefined, members:undefined }))
  }

  const validateStep = (currentStep) => {
    const nextErrors = {}
    const required = (key, value, message='This field is required.') => {
      if (!String(value || '').trim()) nextErrors[key] = message
    }
    if (currentStep === 1) {
      for (const [key,label] of [['name','Full name'],['email','Email'],['college','College name'],['branch','Branch'],['phone','Contact number'],['address','Address']]) {
        required(`leader.${key}`, data.leader[key], `${label} is required.`)
      }
      if (data.leader.email.trim() && !emailPattern.test(data.leader.email.trim())) nextErrors['leader.email'] = 'Enter a valid email address.'
      if (data.leader.phone.trim() && !phonePattern.test(data.leader.phone.trim())) nextErrors['leader.phone'] = 'Enter a valid 10-digit Indian mobile number.'
    }
    if (currentStep === 2) {
      required('teamName', data.teamName)
      if (data.teamName.trim() && (data.teamName.trim().length < 3 || data.teamName.trim().length > 40)) {
        nextErrors.teamName = 'Team name must be 3–40 characters.'
      }
    }
    if (currentStep === 3) {
      if (data.members.length > 4) nextErrors.members = 'Teams must have 1–5 members, including the leader.'
      data.members.forEach((member,index) => {
        required(`members.${index}.name`, member.name, 'Member name is required.')
        required(`members.${index}.email`, member.email, 'Member email is required.')
        required(`members.${index}.phone`, member.phone, 'Member phone is required.')
        if (member.email.trim() && !emailPattern.test(member.email.trim())) nextErrors[`members.${index}.email`] = 'Enter a valid email address.'
        if (member.phone.trim() && !phonePattern.test(member.phone.trim())) nextErrors[`members.${index}.phone`] = 'Enter a valid 10-digit Indian mobile number.'
      })
      const emails = [data.leader.email, ...data.members.map(member => member.email)].map(value => value.trim().toLowerCase()).filter(Boolean)
      const phones = [data.leader.phone, ...data.members.map(member => member.phone)].map(value => value.trim()).filter(Boolean)
      if (new Set(emails).size !== emails.length) nextErrors.members = 'Every team member must have a unique email address.'
      if (new Set(phones).size !== phones.length) nextErrors.members = 'Every team member must have a unique phone number.'
    }
    if (currentStep === 4) {
      required('transactionId', data.transactionId, 'Transaction ID / UTR is required.')
      if (data.transactionId.trim() && !utrPattern.test(data.transactionId.trim())) nextErrors.transactionId = 'Enter 8–25 letters or numbers.'
      if (!data.termsAccepted) nextErrors.termsAccepted = 'Please accept the Terms and Conditions to continue.'
    }
    setErrors(nextErrors)
    const firstError = Object.keys(nextErrors)[0]
    if (firstError) {
      requestAnimationFrame(() => {
        const element = document.querySelector(`[data-field="${firstError}"]`)
        element?.scrollIntoView({ behavior:'smooth', block:'center' })
        element?.querySelector('input, textarea, button')?.focus()
      })
      return false
    }
    return true
  }

  const moveNext = () => {
    setApiError('')
    if (validateStep(step)) setStep(current => Math.min(5, current + 1))
  }

  const openCloseConfirmation = () => {
    if (success || !hasFormInput(data)) {
      removeSavedDraft()
      close()
      return
    }
    setConfirmDiscard(true)
  }

  const discardAndClose = () => {
    removeSavedDraft()
    setConfirmDiscard(false)
    close()
  }

  const handleDialogKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      if (termsOpen) setTermsOpen(false)
      else if (confirmDiscard) setConfirmDiscard(false)
      else openCloseConfirmation()
      return
    }
    if (event.key !== 'Tab' || !dialogRef.current) return
    const activeDialog = termsOpen
      ? dialogRef.current.querySelector('.terms-modal')
      : confirmDiscard
        ? dialogRef.current.querySelector('.discard-modal')
        : dialogRef.current
    const focusable = [...activeDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href]')]
      .filter(element => element.offsetParent !== null)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  const submit = async () => {
    if (submissionLock.current) return
    for (let currentStep = 1; currentStep <= 4; currentStep += 1) {
      if (!validateStep(currentStep)) {
        setStep(currentStep)
        return
      }
    }
    submissionLock.current = true
    setLoading(true)
    setApiError('')
    const payload = {
      leader:Object.fromEntries(Object.entries(data.leader).map(([key,value]) => [key,value.trim()])),
      teamName:data.teamName.trim(),
      members:data.members.map(member => Object.fromEntries(Object.entries(member).map(([key,value]) => [key,value.trim()]))),
      transactionId:data.transactionId.trim(),
      termsAccepted:data.termsAccepted,
    }
    try {
      const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
      const response = await fetch(`${apiBase}/api/registrations/envision`, {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body:JSON.stringify(payload),
      })
      let result
      try {
        result = await response.json()
      } catch {
        throw new Error('The server returned an unreadable response. Your draft is saved; please try again.')
      }
      if (!response.ok) {
        if (Array.isArray(result.fields)) {
          setErrors(Object.fromEntries(result.fields.map(field => [field.field,field.message])))
        }
        throw new Error(result.error || 'Registration could not be completed. Please try again.')
      }
      removeSavedDraft()
      setSuccess({
        ...result.summary,
        transactionId:payload.transactionId,
        leaderName:payload.leader.name,
      })
    } catch (error) {
      setApiError(error.message || 'The server could not be reached. Your draft is saved; please try again.')
    } finally {
      submissionLock.current = false
      setLoading(false)
    }
  }

  const copyRegistrationId = async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(success.registrationId)
      else {
        const field = document.createElement('textarea')
        field.value = success.registrationId
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        const copied = document.execCommand('copy')
        field.remove()
        if (!copied) throw new Error('Copy is unavailable in this browser.')
      }
      setApiError('Registration ID copied.')
    } catch {
      setApiError('Could not copy the ID. Select and copy it manually.')
    }
  }

  const downloadSummary = () => {
    const rows = [
      ['Registration ID',success.registrationId],
      ['Team Name',success.teamName],
      ['Team Leader',success.leaderName],
      ['Transaction ID / UTR',success.transactionId],
      ['Payment Status','Payment Verification Pending'],
    ]
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      setApiError('Allow pop-ups to print or save your registration summary as PDF.')
      return
    }
    printWindow.document.write(`<!doctype html><html><head><title>ENVISION ${escapeHtml(success.registrationId)}</title><style>body{font:16px Arial,sans-serif;color:#111B43;padding:48px;max-width:760px;margin:auto}h1{font-size:38px}table{width:100%;border-collapse:collapse}td{padding:14px;border:3px solid #111B43}td:first-child{font-weight:bold;background:#FFD447}small{display:block;margin-top:28px}</style></head><body><p>TECHALFA 2.0 · ENVISION</p><h1>Registration Summary</h1><table>${rows.map(([key,value]) => `<tr><td>${escapeHtml(key)}</td><td>${escapeHtml(value)}</td></tr>`).join('')}</table><small>Payment verification is pending. This receipt does not confirm payment.</small><script>window.onload=()=>window.print()</script></body></html>`)
    printWindow.document.close()
    printWindow.opener = null
  }

  return (
    <motion.div className="modal-backdrop registration-backdrop" role="presentation" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event => {
      if (event.target === event.currentTarget) openCloseConfirmation()
    }}>
      <motion.div
        className="registration-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="registration-title"
        ref={dialogRef}
        onKeyDown={handleDialogKeyDown}
        initial={{opacity:0,y:28,scale:.98}}
        animate={{opacity:1,y:0,scale:1}}
        exit={{opacity:0,y:20,scale:.98}}
        transition={{duration:.22}}
      >
        <button ref={closeRef} className="modal-close" onClick={openCloseConfirmation} aria-label="Close registration"><X/></button>
        {success ? (
          <div className="success-state">
              <div className="confetti" aria-hidden="true">{Array.from({ length:16 },(_,index)=><i key={index} style={{'--confetti-index':index}}/>)}</div>
            <span className="success-ring"><Check aria-hidden="true"/></span>
            <span className="eyebrow">ENVISION · TECHALFA 2.0</span>
            <h2 id="registration-title">Registration Successful 🎉</h2>
            <div className="success-id"><span>Registration ID</span><strong>{success.registrationId}</strong></div>
            <div className="success-details">
              <div><span>Team Name</span><strong>{success.teamName}</strong></div>
              <div><span>Team Leader</span><strong>{success.leaderName}</strong></div>
              <div><span>Transaction ID / UTR</span><strong>{success.transactionId}</strong></div>
              <div><span>Status</span><strong className="status-pending">Payment Verification Pending</strong></div>
            </div>
            <p>Payment will be verified by the organizers. This registration does not confirm payment.</p>
            {apiError && <p className="form-notice" role="status">{apiError}</p>}
            <div className="modal-actions success-actions">
              <button className="btn secondary" onClick={copyRegistrationId}><Copy size={16}/>Copy Registration ID</button>
              <button className="btn secondary" onClick={downloadSummary}><Download size={16}/>Print / Save PDF</button>
              <button className="btn primary" onClick={close}>Return to Website</button>
            </div>
          </div>
        ) : (
          <>
            <div className="modal-head">
              <img className="registration-brand-mark" src="/assets/techalfa-mark.png" alt="TechAlfa globe"/>
              <span className="eyebrow">ENVISION · TEAM REGISTRATION</span>
              <h2 id="registration-title">{stepNames[step - 1]}</h2>
              <p>Complete each step to register your team of 1–5 students.</p>
            </div>
            <div className="registration-progress" role="progressbar" aria-label={`Step ${step} of 5`} aria-valuemin={1} aria-valuemax={5} aria-valuenow={step}>
              <div className="progress-track"><motion.span animate={{width:`${step * 20}%`}} transition={{duration:.25}}/></div>
              <div className="progress-labels">{stepNames.map((name,index)=><span className={index + 1 <= step?'active':''} key={name}>{index + 1}. {name}</span>)}</div>
            </div>

            {step === 1 && <div className="form-grid">
              <FormField errors={errors} name="name" errorKey="leader.name" label="Full Name" value={data.leader.name} onChange={updateLeader} autoComplete="name"/>
              <FormField errors={errors} name="email" errorKey="leader.email" label="Email Address" value={data.leader.email} onChange={updateLeader} type="email" autoComplete="email"/>
              <FormField errors={errors} name="college" errorKey="leader.college" label="College Name" value={data.leader.college} onChange={updateLeader}/>
              <FormField errors={errors} name="branch" errorKey="leader.branch" label="Branch" value={data.leader.branch} onChange={updateLeader}/>
              <FormField errors={errors} name="phone" errorKey="leader.phone" label="Contact Number" value={data.leader.phone} onChange={updateLeader} type="tel" inputMode="numeric" maxLength={10} autoComplete="tel"/>
              <label className="form-field" data-field="leader.address"><span>Address</span><textarea name="address" value={data.leader.address} onChange={updateLeader} aria-invalid={Boolean(errors['leader.address'])}/>{errors['leader.address'] && <small role="alert">{errors['leader.address']}</small>}</label>
            </div>}

            {step === 2 && <div className="form-grid">
              <FormField errors={errors} name="teamName" label="Team Name" value={data.teamName} onChange={event => {
                setData(current => ({ ...current, teamName:event.target.value }))
                setErrors(current => ({ ...current, teamName:undefined }))
              }} minLength={3} maxLength={40} placeholder="3–40 characters"/>
              <FormField errors={errors} name="leaderName" label="Team Leader Name" value={data.leader.name} readOnly/>
              <FormField errors={errors} name="leaderEmail" label="Team Leader Email" value={data.leader.email} readOnly type="email"/>
              <FormField errors={errors} name="leaderPhone" label="Team Leader Mobile" value={data.leader.phone} readOnly/>
            </div>}

            {step === 3 && <div className="members-area" data-field="members">
              <div className="team-counter">Team size: <strong>{data.members.length + 1}/5</strong> <span>· Team leader included</span></div>
              {errors.members && <p className="error-text" role="alert">{errors.members}</p>}
              <div className="member-card leader-card"><span>TEAM LEADER · MEMBER 1</span><strong>{data.leader.name || 'Complete leader details in Step 1'}</strong></div>
              {data.members.map((member,index) => <div className="member-card" key={index}>
                <div className="member-head"><strong>Team Member {index + 2}</strong><button type="button" disabled={data.members.length <= 1} onClick={() => setData(current => ({ ...current, members:current.members.filter((_,memberIndex) => memberIndex !== index) }))} aria-label={`Remove team member ${index + 2}`}><Trash2 size={16}/> Remove</button></div>
                <div className="form-grid">
                  <FormField errors={errors} name="name" errorKey={`members.${index}.name`} label="Full Name" value={member.name} onChange={event => updateMember(index,event)}/>
                  <FormField errors={errors} name="email" errorKey={`members.${index}.email`} label="Email Address" value={member.email} onChange={event => updateMember(index,event)} type="email"/>
                  <FormField errors={errors} name="phone" errorKey={`members.${index}.phone`} label="Contact Number" value={member.phone} onChange={event => updateMember(index,event)} type="tel" inputMode="numeric" maxLength={10}/>
                </div>
              </div>)}
              <button className="btn secondary add-member" type="button" onClick={() => {
                setData(current => current.members.length < 4 ? ({ ...current, members:[...current.members,blankMember()] }) : current)
              }} disabled={data.members.length >= 4}><Plus size={17}/> Add Member</button>
            </div>}

            {step === 4 && <div className="payment-layout">
              <div className="fee-panel"><span>ENVISION Registration Fee</span><strong>₹1,000</strong><small>per team</small></div>
              <div className="qr-panel"><img src="/assets/payment-qr.png" alt="ENVISION payment QR code" onError={event => {
                event.currentTarget.hidden = true
                event.currentTarget.nextElementSibling.hidden = false
              }}/><div className="qr-placeholder" hidden><strong>PAYMENT QR</strong><span>Organizer payment QR to be supplied.</span></div>
                <p>Scan → Pay ₹1,000 → Enter UTR / Transaction ID</p>
              </div>
              <FormField errors={errors} name="transactionId" label="Transaction ID / UTR" value={data.transactionId} onChange={event => {
                setData(current => ({ ...current, transactionId:event.target.value }))
                setErrors(current => ({ ...current, transactionId:undefined }))
              }} minLength={8} maxLength={25} autoComplete="off" placeholder="8–25 letters or numbers"/>
              <div className="consent-wrap" data-field="termsAccepted">
                <label className="consent"><input type="checkbox" checked={data.termsAccepted} onChange={event => {
                  setData(current => ({ ...current, termsAccepted:event.target.checked }))
                  setErrors(current => ({ ...current, termsAccepted:undefined }))
                }}/>I accept the <button type="button" onClick={() => setTermsOpen(true)}>Terms and Conditions</button>.</label>
                {errors.termsAccepted && <small role="alert">{errors.termsAccepted}</small>}
              </div>
            </div>}

            {step === 5 && <div className="review-grid">
              <div className="review-heading"><h3>Team Leader Details</h3><button type="button" onClick={() => setStep(1)}>Edit</button></div>
              <div><span>Name</span><strong>{data.leader.name}</strong></div><div><span>Email</span><strong>{data.leader.email}</strong></div><div><span>College / Branch</span><strong>{data.leader.college} · {data.leader.branch}</strong></div><div><span>Contact</span><strong>{data.leader.phone}</strong></div><div className="review-wide"><span>Address</span><strong>{data.leader.address}</strong></div>
              <div className="review-heading"><h3>Team Details</h3><button type="button" onClick={() => setStep(2)}>Edit</button></div>
              <div><span>Team Name</span><strong>{data.teamName}</strong></div><div><span>Team Size</span><strong>{data.members.length + 1} members</strong></div>
              {data.members.map((member,index)=><div key={index}><span>Member {index + 2}</span><strong>{member.name} · {member.email} · {member.phone}</strong></div>)}
              <div className="review-heading"><h3>Payment & Consent</h3><button type="button" onClick={() => setStep(4)}>Edit</button></div>
              <div><span>Registration Fee</span><strong>₹1,000 per team</strong></div><div><span>Transaction ID / UTR</span><strong>{data.transactionId}</strong></div><div className="review-wide"><span>Terms and Conditions</span><strong>{data.termsAccepted ? 'Accepted' : 'Not accepted'}</strong></div>
            </div>}

            {apiError && <p className="form-notice" role="alert">{apiError}</p>}
            <div className="modal-actions">
              {step > 1 && <button className="btn secondary" onClick={() => { setApiError(''); setStep(current => current - 1) }} disabled={loading}><ArrowLeft size={17}/> Back</button>}
              {step < 5
                ? <button className="btn primary" onClick={moveNext}>Next <ArrowRight size={17}/></button>
                : <button className="btn primary" onClick={submit} disabled={loading}>{loading?'Submitting…':'Submit Registration'} <ArrowRight size={17}/></button>}
            </div>
          </>
        )}
      </motion.div>

      <AnimatePresence>
        {termsOpen && <motion.div className="nested-modal" role="presentation" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event => {
          if (event.target === event.currentTarget) setTermsOpen(false)
        }}><motion.div className="terms-modal" role="dialog" aria-modal="true" aria-labelledby="terms-title" initial={{y:12}} animate={{y:0}} exit={{y:12}}>
          <button ref={termsCloseRef} className="modal-close" onClick={() => setTermsOpen(false)} aria-label="Close terms"><X/></button><span className="eyebrow">ENVISION Registration</span><h2 id="terms-title">Terms & Conditions</h2><p>To Be Announced.</p><button className="btn primary" onClick={() => setTermsOpen(false)}>Close</button>
        </motion.div></motion.div>}
        {confirmDiscard && <motion.div className="nested-modal" role="presentation" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><motion.div className="terms-modal discard-modal" role="alertdialog" aria-modal="true" aria-labelledby="discard-title" initial={{y:12}} animate={{y:0}} exit={{y:12}}>
          <span className="eyebrow">Unsaved Registration</span><h2 id="discard-title">Discard progress?</h2><p>Your entries are saved in this browser. Discarding will delete the saved draft.</p><div className="modal-actions"><button ref={discardKeepRef} className="btn secondary" onClick={() => setConfirmDiscard(false)}>Keep Editing</button><button className="btn primary" onClick={discardAndClose}>Discard Progress</button></div>
        </motion.div></motion.div>}
      </AnimatePresence>
    </motion.div>
  )
}
