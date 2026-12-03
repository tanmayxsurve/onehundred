# Database Schema Analysis for Production

**Date:** December 3, 2026  
**Database:** onehundred_spaces (Cloudflare D1)

## Current Schema Summary

```sql
spaces (
  id INTEGER PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available', 'claimed')),
  owner_name TEXT,
  owner_link TEXT,
  owner_description TEXT,
  claimed_at DATETIME,
  dodo_payment_id TEXT,
  dodo_session_id TEXT,
  owner_email TEXT,
  owner_icon TEXT
)
```

**Current State:** 100 records, all claimed

---

## Production Readiness Assessment

### ✅ What's Good

1. **PRIMARY KEY** - Proper integer-based primary key
2. **UNIQUE constraint** - `number` field prevents duplicates
3. **CHECK constraint** - Status validation at database level
4. **Nullable fields** - Proper handling of optional owner data
5. **Payment tracking** - Dodo payment/session IDs for reconciliation

### ❌ Critical Issues for Production

#### 1. **Missing Audit Timestamps** ⚠️ CRITICAL
```sql
-- Missing:
created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL
updated_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL
```

**Why it matters:**
- Can't track when spaces were first created
- Can't detect stale data or last modification time
- Impossible to generate time-based analytics
- Compliance/legal requirements often mandate this

---

#### 2. **No Unique Constraint on Payment ID** ⚠️ HIGH
```sql
-- Current: dodo_payment_id TEXT (allows duplicates!)
-- Should be: UNIQUE constraint where NOT NULL
```

**Risk:** 
- Same payment could be recorded multiple times
- Payment reconciliation becomes unreliable
- Financial audit trail is compromised

---

#### 3. **No Indexes** ⚠️ HIGH
```sql
-- Missing indexes on:
- status (queried constantly)
- dodo_payment_id (payment lookups)
- owner_email (customer support queries)
- claimed_at (time-based queries)
```

**Impact:**
- Slow queries as data grows
- Full table scans on every status check
- Poor performance for analytics

---

#### 4. **No Soft Delete Support** ⚠️ MEDIUM
```sql
-- Missing: deleted_at DATETIME
```

**Why needed:**
- Refunds should mark space as available, not delete history
- Need to track who had space before refund
- Recovery mechanism if accidentally deleted

---

#### 5. **No Audit Log** ⚠️ MEDIUM
**Missing:** Separate audit table to track all changes

**Why it matters:**
- Can't track who changed what and when
- Debugging payment issues requires full history
- Legal/compliance requirements for financial transactions
- Customer disputes need proof of changes

---

#### 6. **No Data Validation** ⚠️ LOW-MEDIUM
```sql
-- Missing constraints:
- owner_email format validation
- owner_link URL validation
- Text field length limits (DoS risk)
```

**Risk:**
- Invalid emails stored
- Malformed URLs break UI
- Unlimited text could fill database

---

## Recommended Changes

### Priority 1: Essential for Production

```sql
-- 1. Add audit timestamps
ALTER TABLE spaces ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL;
ALTER TABLE spaces ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL;

-- 2. Add unique constraint on payment ID
CREATE UNIQUE INDEX idx_spaces_dodo_payment_id_unique 
  ON spaces(dodo_payment_id) 
  WHERE dodo_payment_id IS NOT NULL;

-- 3. Add critical indexes
CREATE INDEX idx_spaces_status ON spaces(status);
CREATE INDEX idx_spaces_claimed_at ON spaces(claimed_at);
CREATE INDEX idx_spaces_owner_email ON spaces(owner_email);
```

### Priority 2: Strongly Recommended

```sql
-- 4. Add soft delete support
ALTER TABLE spaces ADD COLUMN deleted_at DATETIME;

-- 5. Create audit log table
CREATE TABLE spaces_audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  space_id INTEGER NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('created', 'updated', 'claimed', 'refunded', 'deleted')),
  old_values JSON,
  new_values JSON,
  changed_by TEXT,
  ip_address TEXT,
  changed_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (space_id) REFERENCES spaces(id)
);

CREATE INDEX idx_audit_log_space_id ON spaces_audit_log(space_id);
CREATE INDEX idx_audit_log_changed_at ON spaces_audit_log(changed_at);
```

### Priority 3: Nice to Have

```sql
-- 6. Add analytics tracking
ALTER TABLE spaces ADD COLUMN view_count INTEGER DEFAULT 0;
ALTER TABLE spaces ADD COLUMN click_count INTEGER DEFAULT 0;
ALTER TABLE spaces ADD COLUMN last_viewed_at DATETIME;

-- 7. Add field length constraints (via CHECK or app layer)
-- Note: SQLite doesn't support ALTER TABLE ADD CONSTRAINT CHECK
-- These should be enforced in application code or during table recreation
```

---

## Migration Strategy

### Option A: Incremental (Safer, No Downtime)
Run migrations one at a time, verify each step:
1. Add `created_at` and `updated_at` ✅
2. Add indexes ✅
3. Add unique constraint on payment ID ✅
4. Add soft delete column ✅
5. Create audit log table ✅

### Option B: Full Rebuild (Risky, Requires Downtime)
1. Export all data
2. Drop and recreate table with new schema
3. Import data with backfilled timestamps
4. Test thoroughly

**Recommendation:** Use Option A (incremental)

---

## Application Code Changes Required

### 1. Update TypeScript Interface
```typescript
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
  
  // NEW FIELDS:
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  view_count?: number;
  click_count?: number;
}
```

### 2. Update Database Queries
```typescript
// Always set updated_at on updates
await db.prepare(`
  UPDATE spaces 
  SET status = ?, updated_at = CURRENT_TIMESTAMP 
  WHERE id = ?
`).bind(status, id).run();

// Filter out soft-deleted records
await db.prepare(`
  SELECT * FROM spaces 
  WHERE deleted_at IS NULL 
  ORDER BY id
`).all();
```

### 3. Add Audit Logging
```typescript
// Log all important changes
async function logSpaceChange(
  spaceId: number, 
  action: string, 
  oldValues: any, 
  newValues: any
) {
  await db.prepare(`
    INSERT INTO spaces_audit_log 
    (space_id, action, old_values, new_values, changed_by, ip_address)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    spaceId,
    action,
    JSON.stringify(oldValues),
    JSON.stringify(newValues),
    'system', // or user identifier
    request.headers.get('cf-connecting-ip')
  ).run();
}
```

---

## Summary

### Must Add Before Production:
- ✅ `created_at` and `updated_at` timestamps
- ✅ Unique constraint on `dodo_payment_id`
- ✅ Indexes on `status`, `claimed_at`, `owner_email`
- ✅ `deleted_at` for soft deletes
- ✅ Audit log table

### Should Consider:
- Analytics columns (view/click tracking)
- Field length validation
- Email format validation

### Can Skip for MVP:
- Complex foreign key relationships
- Advanced search indexes
- Real-time analytics tables

---

## Ready to Apply?

The migration SQL is ready at:
`schema-migrations/001_add_production_features.sql`

Would you like me to:
1. Apply these migrations to your production database?
2. Test on a copy first?
3. Modify the migration based on your priorities?
