import 'server-only'
import { candidateRegistrationEnabled } from '@/config/features'
import { registrationsRepo, type Registration } from '@/data/payload/registrations'
import { ACCESS_TOKEN_PATTERN, hashAccessToken } from './core'

/** The registration a private link belongs to, or null (also when the feature is off). */
export async function registrationForToken(token: string): Promise<Registration | null> {
  if (!candidateRegistrationEnabled || !ACCESS_TOKEN_PATTERN.test(token)) return null
  return registrationsRepo.findByTokenHash(hashAccessToken(token))
}
