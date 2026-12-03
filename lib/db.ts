// lib/db.ts

export interface Space {
  id: number;
  number: string;
  price: number;
  status: 'available' | 'claimed';
  owner_name?: string | null;
  owner_link?: string | null;
  owner_description?: string | null;
  owner_icon?: string | null;
  claimed_at?: string | null;
  dodo_payment_id?: string | null;
  dodo_session_id?: string | null;
  owner_email?: string | null;
  // New production fields
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface AuditLog {
  id: number;
  space_id: number;
  action: 'created' | 'updated' | 'claimed' | 'refunded' | 'deleted';
  old_values?: string | null;
  new_values?: string | null;
  changed_by?: string | null;
  ip_address?: string | null;
  changed_at: string;
}

export function getMockSpaces(): Space[] {
  return Array.from({ length: 100 }, (_, i) => {
    const id = i + 1;
    const price = 5 + (id - 1) * 5;
    const number = String(id).padStart(3, '0');
    const now = new Date().toISOString();

    // Only space #1 is claimed - spaces must be claimed sequentially
    if (id === 1) {
      return {
        id,
        number,
        price,
        status: 'claimed',
        owner_name: 'Acme Corp',
        owner_link: 'https://acme.example.com',
        owner_description: 'Building the future of work',
        owner_icon: 'https://www.acme.com/favicon.ico',
        claimed_at: '2026-11-30 06:11:54',
        dodo_payment_id: 'dodo_1',
        dodo_session_id: 'session_1',
        owner_email: 'contact@acme.example.com',
        created_at: '2026-11-30 06:11:54',
        updated_at: '2026-11-30 06:11:54',
      };
    }

    return {
      id,
      number,
      price,
      status: 'available',
      created_at: now,
      updated_at: now,
    };
  });
}
