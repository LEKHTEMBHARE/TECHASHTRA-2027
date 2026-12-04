import mongoose from 'mongoose'
import EnvisionRegistration from '../models/EnvisionRegistration.js'
import RegistrationCounter from '../models/RegistrationCounter.js'
import WorkshopCounter from '../models/WorkshopCounter.js'
import WorkshopRegistration from '../models/WorkshopRegistration.js'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/envision'
  await mongoose.connect(uri)
  await Promise.all([EnvisionRegistration.init(), RegistrationCounter.init(), WorkshopRegistration.init(), WorkshopCounter.init()])
  await WorkshopCounter.updateOne({_id:'workshop'},{$setOnInsert:{sequence:0}}, {upsert:true}).catch(error=>{if(error.code!==11000)throw error})
  try {
    await RegistrationCounter.updateOne(
      { _id:'envision' },
      { $setOnInsert:{ sequence:0 } },
      { upsert:true },
    )
  } catch (error) {
    if (error.code !== 11000) throw error
  }
}
