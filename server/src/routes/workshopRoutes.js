import { Router } from 'express'
import { z } from 'zod'
import { rateLimit } from 'express-rate-limit'
import WorkshopRegistration from '../models/WorkshopRegistration.js'
import WorkshopCounter from '../models/WorkshopCounter.js'

const router=Router()
const limiter=rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:true,legacyHeaders:false,message:{error:'Too many workshop registration attempts. Please try again later.'}})
const schema=z.object({
  name:z.string().trim().min(1).max(100),email:z.email(),phone:z.string().regex(/^[6-9]\d{9}$/),
  college:z.string().trim().min(1).max(160),branch:z.string().trim().min(1).max(100),
  academicYear:z.string().trim().min(1).max(50),workshop:z.enum(['Artificial Intelligence','Agentic AI','Data Science']),
  transactionId:z.string().trim().regex(/^[A-Za-z0-9]{8,25}$/),termsAccepted:z.literal(true),
})
router.post('/',limiter,async(req,res,next)=>{
  const parsed=schema.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({error:'Please correct the workshop registration details.',fields:parsed.error.issues.map(i=>({field:i.path.join('.'),message:i.message}))})
  try{
    const now=new Date();const expectedFee=now<=new Date('2026-12-31T23:59:59+05:30')?899:1000
    const counter=await WorkshopCounter.findOneAndUpdate({_id:'workshop'},{$inc:{sequence:1}},{new:true,upsert:true,setDefaultsOnInsert:true})
    const registrationId=`TWS27-${String(counter.sequence).padStart(6,'0')}`
    const created=await WorkshopRegistration.create({...parsed.data,email:parsed.data.email.toLowerCase(),fee:expectedFee,registrationId,transactionKey:parsed.data.transactionId.toUpperCase(),termsAcceptedAt:new Date(),paymentStatus:'pending'})
    res.status(201).json({registrationId,summary:{registrationId,teamName:created.workshop,leaderName:created.name,paymentStatus:created.paymentStatus}})
  }catch(error){
    if(error.code===11000)return res.status(409).json({error:'This Transaction ID / UTR has already been used.'})
    next(error)
  }
})
router.get('/:registrationId',async(req,res,next)=>{
  try{
    const item=await WorkshopRegistration.findOne({registrationId:req.params.registrationId}).select('registrationId name email phone workshop fee paymentStatus createdAt').lean()
    if(!item)return res.status(404).json({error:'Registration not found.'})
    res.json({registrationId:item.registrationId,name:item.name,workshop:item.workshop,fee:item.fee,paymentStatus:item.paymentStatus,createdAt:item.createdAt})
  }catch(error){next(error)}
})
export default router
