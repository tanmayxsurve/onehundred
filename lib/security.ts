/**
 * CSRF token utilities
 * Generate and validate CSRF tokens for state-changing operations
 */

import { createHash, randomBytes } from 'crypto';

export function generateCSRFToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashCSRFToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function validateCSRFToken(token: string, hash: string): boolean {
  const computedHash = hashCSRFToken(token);
  return computedHash === hash;
}

/**
 * Input sanitization utilities
 */
export function sanitizeString(input: string, maxLength: number = 1000): string {
  if (!input) return '';

  // Remove any HTML/script tags
  let sanitized = input
    .replace(/<[^>]*>/g, '')
    .trim();

  // Limit length
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }

  return sanitized;
}

export function sanitizeURL(input: string): string {
  try {
    const url = new URL(input);

    // Only allow http and https
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new Error('Invalid protocol');
    }

    return url.toString();
  } catch {
    return '';
  }
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}
