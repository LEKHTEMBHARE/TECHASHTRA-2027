import mongoose from 'mongoose'
const schema=new mongoose.Schema({_id:{type:String,required:true},sequence:{type:Number,default:0,min:0}}, {versionKey:false})
export default mongoose.models.WorkshopCounter||mongoose.model('WorkshopCounter',schema)
