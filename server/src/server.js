import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = process.env.PORT || 3001
try {
  await connectDatabase()
  app.listen(port, () => console.log(`TechAlfa API listening on http://localhost:${port}`))
} catch (error) {
  console.error('Unable to connect to MongoDB. Check MONGODB_URI and database network access.')
  console.error(error.message)
  process.exitCode = 1
}
