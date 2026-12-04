import { Router } from 'express'

const router=Router()
const faq=[
  {keys:['fest','techalfa','festival','nagpur','venue'],answer:'TechAlfa 2.0 is held at Ramdeobaba University, Nagpur, from 29–31 January 2027. It includes workshops and the ENVISION hackathon.'},
  {keys:['workshop','ai','agentic','data science'],answer:'Workshops are on 29–30 January 2027. Topics are Artificial Intelligence, Agentic AI, and Data Science. Early Bird is ₹899 until 31 December 2026; Regular is ₹1,000 from 1 January 2027.'},
  {keys:['register','registration','utr','payment'],answer:'Registration has five steps: leader details, team details, members, payment, and final review. The fee is ₹1,000 per team and payment verification remains pending until confirmed.'},
  {keys:['team','member','size','leader'],answer:'ENVISION teams have 1–5 members. The team leader counts as member one.'},
  {keys:['schedule','day','time','timeline'],answer:'Day 1 begins with registration verification and ends after DJ Night. Day 2 resumes at 02:00 AM and includes final judging, results, prize distribution, and departure.'},
  {keys:['prize','pool','money','rupee'],answer:'The ENVISION prize pool is ₹1,00,000. Prizes are ₹50,000, ₹30,000, ₹10,000, ₹6,000, and ₹4,000 for first through fifth place.'},
  {keys:['eligibility','student','eligible','college'],answer:'ENVISION is open to students. Use the team leader’s valid Indian mobile number when registering.'},
  {keys:['contact','coordinator','phone','email','call'],answer:'Contact coordinator Lekh Tembhare at 8766787283 or lekhtembhare@gmail.com.'},
]
router.post('/',(req,res)=>{
  const message=String(req.body?.message||'').toLowerCase()
  if(!message.trim())return res.status(400).json({error:'Please enter a question.'})
  const match=faq.find(item=>item.keys.some(key=>message.includes(key)))
  res.json({answer:match?.answer||'To Be Announced — contact the coordinator.'})
})
export default router
