/**
 * Dodo Payments API Client for onehundred
 * Wrapper for interacting with Dodo Payments API
 * Uses Web Crypto API for edge runtime compatibility
 */
export class DodoPayments {
  private secretKey: string
  private baseUrl: string

  constructor(secretKey: string) {
    this.secretKey = secretKey
    // Use test or live endpoint based on key prefix
    this.baseUrl = secretKey.startsWith('dodo_test_')
      ? 'https://test.dodopayments.com'
      : 'https://live.dodopayments.com'
  }

  /**
   * Create a checkout session for a space purchase
   */
  async createCheckoutSession(params: {
    productId: string
    spaceNumber: string
    price: number
    successUrl: string
    cancelUrl: string
    metadata?: Record<string, string>
  }): Promise<{ sessionId: string; checkoutUrl: string }> {
    try {
      // Debug: log the secret key (first 20 chars and last 10 chars for security)
      const keyPreview = this.secretKey ?
        `${this.secretKey.substring(0, 20)}...${this.secretKey.substring(this.secretKey.length - 10)}` :
        'NO KEY';
      console.log('[Dodo] Using API endpoint:', this.baseUrl);
      console.log('[Dodo] API key preview:', keyPreview);
      console.log('[Dodo] Product ID:', params.productId);

      const payload = {
        product_cart: [
          {
            product_id: params.productId,
            quantity: 1
          }
        ],
        success_url: params.successUrl,
        cancel_url: params.cancelUrl,
        metadata: {
          space: params.spaceNumber,
          price: params.price.toString(),
          ...params.metadata,
        },
      }

      console.log('[Dodo] Request payload:', JSON.stringify(payload, null, 2));

      const response = await fetch(`${this.baseUrl}/checkouts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      console.log('[Dodo] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text()
        console.log('[Dodo] Error response:', errorText);
        let error
        try {
          error = JSON.parse(errorText)
        } catch {
          error = { message: errorText }
        }
        throw new Error(error.message || 'Failed to create checkout session')
      }

      const data = await response.json()
      console.log('[Dodo] Success response:', JSON.stringify(data, null, 2));

      return {
        sessionId: data.session_id || data.id,
        checkoutUrl: data.checkout_url || data.url,
      }
    } catch (error) {
      throw error
    }
  }

  /**
   * Retrieve checkout session details
   */
  async getCheckoutSession(sessionId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/checkout/${sessionId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to retrieve checkout session')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  }
}

/**
 * Get Dodo Payments client instance
 */
export function getDodoClient(): DodoPayments {
  const secretKey = process.env.DODO_SECRET_KEY

  if (!secretKey) {
    throw new Error('DODO_SECRET_KEY is not configured')
  }

  return new DodoPayments(secretKey)
}
