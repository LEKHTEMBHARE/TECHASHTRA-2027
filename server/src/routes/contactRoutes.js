import { Router } from 'express'
import { z } from 'zod'
import { rateLimit } from 'express-rate-limit'
import ContactMessage from '../models/ContactMessage.js'

const router=Router()
const limiter=rateLimit({windowMs:15*60*1000,limit:5,standardHeaders:true,legacyHeaders:false,message:{error:'Too many contact attempts. Please try again later.'}})
router.post('/',limiter,async(req,res,next)=>{
  const schema=z.object({name:z.string().trim().min(2).max(100),email:z.email(),subject:z.string().trim().min(2).max(180),message:z.string().trim().min(10).max(5000)})
  const parsed=schema.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({error:'Please provide valid name, email, subject, and message.'})
  try{await ContactMessage.create(parsed.data);res.status(201).json({success:true})}catch(error){next(error)}
})
export default router
