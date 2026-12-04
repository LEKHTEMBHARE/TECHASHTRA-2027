import { Router } from 'express'
import { z } from 'zod'
import { requireAdmin } from '../middleware/requireAdmin.js'
import { listRegistrations, registrationsCsv, updatePaymentStatus } from '../services/envisionRegistrationService.js'
import WorkshopRegistration from '../models/WorkshopRegistration.js'

const router = Router()
router.use(requireAdmin)

router.get('/workshops', async (req,res,next) => {
  try {
    const page=Math.max(1,Number.parseInt(req.query.page,10)||1)
    const limit=Math.min(100,Math.max(1,Number.parseInt(req.query.limit,10)||25))
    const [registrations,total]=await Promise.all([
      WorkshopRegistration.find().sort({createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),
      WorkshopRegistration.countDocuments(),
    ])
    res.json({registrations,total,page,limit})
  }catch(error){next(error)}
})

router.patch('/workshops/:registrationId/payment-status', async (req,res,next)=>{
  const parsed=z.object({paymentStatus:z.enum(['pending','verified','rejected'])}).safeParse(req.body)
  if(!parsed.success)return res.status(400).json({error:'Payment status must be pending, verified, or rejected.'})
  try{
    const registration=await WorkshopRegistration.findOneAndUpdate({registrationId:req.params.registrationId},{$set:{paymentStatus:parsed.data.paymentStatus}}, {new:true,runValidators:true}).lean()
    if(!registration)return res.status(404).json({error:'Registration not found.'})
    res.json({registration})
  }catch(error){next(error)}
})

router.get('/export.csv', async (req,res,next) => {
  try {
    const { total } = await listRegistrations({ page:1, limit:1 })
    const { registrations } = await listRegistrations({ page:1, limit:Math.max(total,1) })
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="envision-registrations.csv"')
    res.send(registrationsCsv(registrations))
  } catch (error) {
    next(error)
  }
})

router.get('/', async (req,res,next) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25))
  try {
    res.json(await listRegistrations({ page, limit }))
  } catch (error) {
    next(error)
  }
})

router.patch('/:registrationId/payment-status', async (req,res,next) => {
  const parsed = z.object({ paymentStatus:z.enum(['pending','verified','rejected']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error:'Payment status must be pending, verified, or rejected.' })
  try {
    const registration = await updatePaymentStatus(req.params.registrationId, parsed.data.paymentStatus)
    if (!registration) return res.status(404).json({ error:'Registration not found.' })
    res.json({ registration })
  } catch (error) {
    next(error)
  }
})

export default router
