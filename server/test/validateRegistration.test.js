import test from 'node:test'
import assert from 'node:assert/strict'
import { validateRegistration } from '../src/middleware/validateRegistration.js'

const validPayload = () => ({
  leader:{
    name:'  Alex Leader ',
    email:'ALEX@example.com',
    college:'Example College',
    branch:'Computer Science',
    phone:'9876543210',
    address:'12 Example Road',
  },
  teamName:'Core Builders',
  members:[{ name:'Sam Teammate', email:'sam@example.com', phone:'8765432109' }],
  transactionId:'ABC12345UTR',
  termsAccepted:true,
})

function invokeValidation(body) {
  const result = { statusCode:200, jsonBody:null, nextCalled:false }
  const response = {
    status(code) {
      result.statusCode = code
      return this
    },
    json(payload) {
      result.jsonBody = payload
      return this
    },
  }
  const request = { body }
  validateRegistration(request, response, () => { result.nextCalled = true })
  return { ...result, registration:request.registration }
}

test('validates, trims, and normalizes a two-person team', () => {
  const result = invokeValidation(validPayload())
  assert.equal(result.nextCalled, true)
  assert.equal(result.registration.leader.name, 'Alex Leader')
  assert.equal(result.registration.leader.email, 'alex@example.com')
  assert.equal(result.registration.members.length, 1)
})

test('rejects invalid Indian mobile numbers and UTR formats', () => {
  const payload = validPayload()
  payload.leader.phone = '+919876543210'
  payload.leader.email = 'not-an-email'
  payload.transactionId = '123-456'
  const result = invokeValidation(payload)
  assert.equal(result.statusCode, 400)
  assert.equal(result.nextCalled, false)
  assert.ok(result.jsonBody.fields.some(field => field.field === 'leader.phone'))
  assert.ok(result.jsonBody.fields.some(field => field.field === 'leader.email'))
  assert.ok(result.jsonBody.fields.some(field => field.field === 'transactionId'))
})

test('rejects duplicate email addresses or phone numbers within a team', () => {
  const payload = validPayload()
  payload.members[0].email = payload.leader.email
  payload.members[0].phone = payload.leader.phone
  const result = invokeValidation(payload)
  assert.equal(result.statusCode, 400)
  assert.ok(result.jsonBody.fields.some(field => field.field === 'members'))
})

test('allows 1–5 total members and requires a valid team name', () => {
  const payload = validPayload()
  payload.members = []
  payload.teamName = 'x'
  const result = invokeValidation(payload)
  assert.equal(result.statusCode, 400)
  assert.ok(result.jsonBody.fields.some(field => field.field === 'teamName'))

  payload.teamName='Valid Team'
  const validResult=invokeValidation(payload)
  assert.equal(validResult.nextCalled,true)
})

test('accepts five total members and rejects a sixth', () => {
  const payload = validPayload()
  payload.members.push(
    { name:'Rae Teammate', email:'rae@example.com', phone:'7654321098' },
    { name:'Jo Teammate', email:'jo@example.com', phone:'6543210987' },
    { name:'Max Teammate', email:'max@example.com', phone:'9876543211' },
  )
  const fivePersonResult = invokeValidation(payload)
  assert.equal(fivePersonResult.nextCalled, true)
  assert.equal(fivePersonResult.registration.members.length, 4)

  payload.members.push({ name:'Sixth Teammate', email:'sixth@example.com', phone:'9876543212' })
  const sixPersonResult = invokeValidation(payload)
  assert.equal(sixPersonResult.statusCode, 400)
  assert.ok(sixPersonResult.jsonBody.fields.some(field => field.field === 'members'))
})
