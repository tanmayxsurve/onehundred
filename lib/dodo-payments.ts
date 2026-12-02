/**
 * Dodo Payments API Client for onehundred
 * Uses the official Dodo Payments SDK for all interactions
 */
import DodoPayments from 'dodopayments'

export function getDodoClient() {
  const secretKey = process.env.DODO_SECRET_KEY

  if (!secretKey) {
    throw new Error('DODO_SECRET_KEY is not configured')
  }

  // Determine environment based on key prefix
  const environment = secretKey.startsWith('dodo_test_') ? 'test_mode' : 'live_mode'

  return new DodoPayments({
    bearerToken: secretKey,
    environment: environment as any,
  })
}
