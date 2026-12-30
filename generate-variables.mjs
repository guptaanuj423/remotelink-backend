import { randomBytes } from 'node:crypto'
const key = () => randomBytes(48).toString('base64url')
console.log('NODE_ENV=production')
console.log('TRUST_PROXY=1')
console.log('ICE_MODE=direct')
console.log('JWT_SECRET=' + key())
console.log('JWT_REFRESH_SECRET=' + key())
console.log('MONGODB_URI=${{MongoDB.MONGO_URL}}')
