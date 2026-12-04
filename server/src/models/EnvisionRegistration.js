import mongoose from 'mongoose'

const personSchema = new mongoose.Schema({
  name:{ type:String, required:true, trim:true, maxlength:100 },
  email:{ type:String, required:true, trim:true, lowercase:true, maxlength:254 },
  phone:{ type:String, required:true, match:/^[6-9]\d{9}$/ },
}, { _id:false })

const leaderSchema = new mongoose.Schema({
  ...personSchema.obj,
  college:{ type:String, required:true, trim:true, maxlength:160 },
  branch:{ type:String, required:true, trim:true, maxlength:100 },
  address:{ type:String, required:true, trim:true, maxlength:400 },
}, { _id:false })

const envisionRegistrationSchema = new mongoose.Schema({
  registrationId:{ type:String, required:true, unique:true, immutable:true, index:true },
  leader:{ type:leaderSchema, required:true },
  teamName:{ type:String, required:true, trim:true, minlength:3, maxlength:40 },
  teamNameKey:{ type:String, required:true, unique:true, select:false },
  members:{ type:[personSchema], required:true, validate:{ validator:members => members.length >= 0 && members.length <= 4, message:'Team size must be 1–5 including the leader.' } },
  teamSize:{ type:Number, required:true, min:2, max:4 },
  transactionId:{ type:String, required:true, select:false },
  transactionKey:{ type:String, required:true, unique:true, select:false },
  termsAccepted:{ type:Boolean, required:true, validate:value => value === true },
  termsAcceptedAt:{ type:Date, required:true },
  paymentStatus:{ type:String, enum:['pending','verified','rejected'], default:'pending', required:true },
}, { timestamps:true, versionKey:false })

export default mongoose.models.EnvisionRegistration || mongoose.model('EnvisionRegistration', envisionRegistrationSchema)
