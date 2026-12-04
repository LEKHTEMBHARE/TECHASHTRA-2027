import { z } from 'zod'

const requiredText = (max = 120) => z.string().trim().min(1, 'Required.').max(max, `Must be ${max} characters or fewer.`)
const emailSchema = z.string().trim().email('Enter a valid email address.').max(254).transform(value => value.toLowerCase())
const phoneSchema = z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.')

const registrationSchema = z.object({
  leader: z.object({
    name: requiredText(100),
    email: emailSchema,
    college: requiredText(160),
    branch: requiredText(100),
    phone: phoneSchema,
    address: requiredText(400),
  }).strict(),
  teamName: z.string().trim().min(3, 'Team name must be at least 3 characters.').max(40, 'Team name must be 40 characters or fewer.'),
  members: z.array(z.object({
    name: requiredText(100),
    email: emailSchema,
    phone: phoneSchema,
  }).strict()).min(0, 'The leader is sufficient for a one-member team.').max(4, 'A team may have at most 5 members, including the leader.'),
  transactionId: z.string().trim().regex(/^[A-Za-z0-9]{8,25}$/, 'UTR must contain 8–25 alphanumeric characters.'),
  termsAccepted: z.literal(true, { error: 'Terms and Conditions acceptance is required.' }),
}).strict().superRefine((data, context) => {
  const people = [data.leader, ...data.members]
  for (const field of ['email', 'phone']) {
    const values = people.map(person => person[field].toLowerCase())
    if (new Set(values).size !== values.length) {
      context.addIssue({ code:'custom', path:['members'], message:`Team ${field === 'email' ? 'emails' : 'phone numbers'} must be unique.` })
    }
  }
})

export function validateRegistration(req, res, next) {
  const result = registrationSchema.safeParse(req.body)
  if (!result.success) {
    const fields = result.error.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message,
    }))
    return res.status(400).json({ error:'Please correct the registration details.', fields })
  }
  req.registration = result.data
  next()
}
