import EnvisionRegistration from '../models/EnvisionRegistration.js'
import RegistrationCounter from '../models/RegistrationCounter.js'

function maskEmail(email) {
  const [name, domain] = email.split('@')
  return `${name.slice(0, 1)}${'*'.repeat(Math.max(2, Math.min(name.length - 1, 6)))}@${domain}`
}

function maskPhone(phone) {
  return `${'*'.repeat(6)}${phone.slice(-4)}`
}

export function publicSummary(registration) {
  return {
    registrationId:registration.registrationId,
    teamName:registration.teamName,
    teamSize:registration.teamSize,
    leader:{
      name:registration.leader.name,
      email:maskEmail(registration.leader.email),
      phone:maskPhone(registration.leader.phone),
    },
    paymentStatus:registration.paymentStatus,
    createdAt:registration.createdAt,
  }
}

export async function createRegistration(data) {
  const counter = await RegistrationCounter.findOneAndUpdate(
    { _id:'envision' },
    { $inc:{ sequence:1 } },
    { new:true, upsert:true, setDefaultsOnInsert:true },
  )
  const registrationId = `ENV27-${String(counter.sequence).padStart(6, '0')}`
  const registration = await EnvisionRegistration.create({
    registrationId,
    leader:data.leader,
    teamName:data.teamName,
    teamNameKey:data.teamName.toLocaleLowerCase('en-IN'),
    members:data.members,
    teamSize:data.members.length + 1,
    transactionId:data.transactionId,
    transactionKey:data.transactionId.toUpperCase(),
    termsAccepted:true,
    termsAcceptedAt:new Date(),
  })
  return publicSummary(registration)
}

export async function findPublicRegistration(registrationId) {
  const registration = await EnvisionRegistration.findOne({ registrationId })
    .select('registrationId teamName teamSize leader.name leader.email leader.phone paymentStatus createdAt')
    .lean()
  return registration ? publicSummary(registration) : null
}

export async function listRegistrations({ page, limit }) {
  const [registrations, total] = await Promise.all([
    EnvisionRegistration.find().sort({ createdAt:-1 }).skip((page - 1) * limit).limit(limit)
      .select('+transactionId')
      .lean(),
    EnvisionRegistration.countDocuments(),
  ])
  return { registrations, total, page, limit }
}

export async function updatePaymentStatus(registrationId, paymentStatus) {
  return EnvisionRegistration.findOneAndUpdate(
    { registrationId },
    { $set:{ paymentStatus } },
    { new:true, runValidators:true },
  ).select('registrationId teamName teamSize paymentStatus createdAt').lean()
}

export function registrationsCsv(registrations) {
  const fields = ['registrationId','teamName','teamSize','leaderName','leaderEmail','leaderPhone','transactionId','paymentStatus','createdAt']
  const escape = value => {
    const text = String(value ?? '')
    const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
    return `"${safeText.replaceAll('"', '""')}"`
  }
  const rows = registrations.map(item => [
    item.registrationId,
    item.teamName,
    item.teamSize,
    item.leader.name,
    item.leader.email,
    item.leader.phone,
    item.transactionId,
    item.paymentStatus,
    item.createdAt.toISOString(),
  ])
  return [fields, ...rows].map(row => row.map(escape).join(',')).join('\r\n')
}
