import mongoose from 'mongoose'

const workshopSchema=new mongoose.Schema({
  registrationId:{type:String,required:true,unique:true,index:true,immutable:true},
  name:{type:String,required:true,trim:true,maxlength:100},
  email:{type:String,required:true,trim:true,lowercase:true,maxlength:254},
  phone:{type:String,required:true,match:/^[6-9]\d{9}$/},
  college:{type:String,required:true,trim:true,maxlength:160},
  branch:{type:String,required:true,trim:true,maxlength:100},
  academicYear:{type:String,required:true,trim:true,maxlength:50},
  workshop:{type:String,required:true,enum:['Artificial Intelligence','Agentic AI','Data Science']},
  fee:{type:Number,required:true,enum:[899,1000]},
  transactionId:{type:String,required:true,select:false},
  transactionKey:{type:String,required:true,unique:true,select:false},
  termsAccepted:{type:Boolean,required:true,default:false},
  termsAcceptedAt:{type:Date,required:true},
  paymentStatus:{type:String,enum:['pending','verified','rejected'],default:'pending'},
},{timestamps:true,versionKey:false})

export default mongoose.models.WorkshopRegistration||mongoose.model('WorkshopRegistration',workshopSchema)
