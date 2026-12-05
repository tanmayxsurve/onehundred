/**
 * Cloudflare bindings type definitions
 * Extends the CloudflareEnv interface from @cloudflare/next-on-pages
 * to include D1 database and other bindings
 */

declare global {
  interface D1Database {
    prepare(query: string): D1PreparedStatement;
  }

  interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
    all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean; meta: Record<string, unknown> }>;
    run(): Promise<D1Result>;
  }

  interface D1Result {
    success: boolean;
    meta: {
      duration: number;
      changes?: number;
      served_by?: string;
      internal_stats?: string;
    };
  }

  interface CloudflareEnv {
    DB: D1Database;
    DODO_PAYMENTS_API_KEY?: string;
    DODO_PRODUCT_ID?: string;
    DODO_WEBHOOK_SECRET?: string;
    NEXT_PUBLIC_SITE_URL?: string;
  }
}

export {};
