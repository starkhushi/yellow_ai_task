import bcrypt from 'bcryptjs'

export class HashService {
  hash(data) {
    return bcrypt.hash(data, 10)
  }

  compare(data, hashed) {
    return bcrypt.compare(data, hashed)
  }
}
