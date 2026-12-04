import { timingSafeEqual } from 'node:crypto'

export function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_API_KEY
  if (!expected) return res.status(503).json({ error:'Admin access is not configured.' })
  const provided = req.get('x-admin-api-key') || ''
  const providedBuffer = Buffer.from(provided)
  const expectedBuffer = Buffer.from(expected)
  const matches = providedBuffer.length === expectedBuffer.length
    && timingSafeEqual(providedBuffer, expectedBuffer)
  if (!matches) return res.status(401).json({ error:'Unauthorized.' })
  next()
}
