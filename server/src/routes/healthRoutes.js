import { Router } from 'express'
import mongoose from 'mongoose'
const router = Router()
router.get('/', (req,res) => {
  const connected = mongoose.connection.readyState === 1
  res.status(connected ? 200 : 503).json({
    status:connected ? 'ok' : 'unavailable',
    service:'TechAlfa 2.0 API',
    storage:connected ? 'MongoDB' : 'MongoDB unavailable',
  })
})
export default router
