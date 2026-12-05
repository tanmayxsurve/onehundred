/**
 * CSRF token utilities
 * Generate and validate CSRF tokens for state-changing operations
 * Uses Web Crypto API for edge runtime compatibility
 */

export function generateCSRFToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function hashCSRFToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function validateCSRFToken(token: string, hash: string): Promise<boolean> {
  const computedHash = await hashCSRFToken(token);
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
