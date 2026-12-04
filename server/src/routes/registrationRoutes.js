import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { validateRegistration } from '../middleware/validateRegistration.js'
import { createRegistration, findPublicRegistration } from '../services/envisionRegistrationService.js'

const router = Router()
const registrationLimiter = rateLimit({
  windowMs:15 * 60 * 1000,
  limit:10,
  standardHeaders:true,
  legacyHeaders:false,
  message:{ error:'Too many registration attempts. Please try again later.' },
})

router.post('/envision', registrationLimiter, validateRegistration, async (req,res,next) => {
  try {
    const summary = await createRegistration(req.registration)
    res.status(201).json({ registrationId:summary.registrationId, summary })
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0]
      const message = field === 'teamNameKey'
        ? 'A registration already exists for this team name.'
        : 'This Transaction ID / UTR has already been used.'
      return res.status(409).json({ error:message })
    }
    next(error)
  }
})
router.get('/envision/:registrationId', async (req,res,next) => {
  try {
    const summary = await findPublicRegistration(req.params.registrationId)
    if (!summary) return res.status(404).json({ error:'Registration not found.' })
    res.json(summary)
  } catch (error) {
    next(error)
  }
})
export default router
