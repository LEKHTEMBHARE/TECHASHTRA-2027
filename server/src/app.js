import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import registrationRoutes from './routes/registrationRoutes.js'
import healthRoutes from './routes/healthRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import chatRoutes from './routes/chatRoutes.js'
import workshopRoutes from './routes/workshopRoutes.js'

const app = express()
app.set('trust proxy', 1)
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

app.use(helmet({
  contentSecurityPolicy:{
    directives:{
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'img-src':["'self'", 'data:', 'https://images.unsplash.com'],
    },
  },
}))
app.use(cors({
  origin(origin, callback) {
    return callback(null, !origin || allowedOrigins.includes(origin))
  },
}))
app.use(express.json({ limit:'24kb', strict:true }))
app.use('/api/registrations', registrationRoutes)
app.use('/api/health', healthRoutes)
app.use('/api/admin/registrations', adminRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/registrations/workshop', workshopRoutes)
app.use((req,res) => res.status(404).json({ error:'Endpoint not found.' }))
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  if (error.type === 'entity.too.large') return res.status(413).json({ error:'Request body is too large.' })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error:'Request body must be valid JSON.' })
  console.error('Unhandled API error:', error)
  res.status(500).json({ error:'The request could not be completed. Please try again.' })
})
export default app
