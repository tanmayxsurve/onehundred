/**
 * Audit logging utilities for tracking database changes
 * Helps maintain compliance and enables debugging
 */

export interface AuditEntry {
  spaceId: number;
  action: 'created' | 'updated' | 'claimed' | 'refunded' | 'deleted';
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  changedBy?: string;
  ipAddress?: string;
}

/**
 * Log a change to the spaces_audit_log table
 * @param db D1Database instance
 * @param entry Audit entry details
 */
export async function logAuditEntry(
  db: D1Database,
  entry: AuditEntry
): Promise<boolean> {
  try {
    const result = await db.prepare(`
      INSERT INTO spaces_audit_log
      (space_id, action, old_values, new_values, changed_by, ip_address, changed_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    `).bind(
      entry.spaceId,
      entry.action,
      entry.oldValues ? JSON.stringify(entry.oldValues) : null,
      entry.newValues ? JSON.stringify(entry.newValues) : null,
      entry.changedBy || 'system',
      entry.ipAddress || 'unknown'
    ).run();

    return result.meta.changes > 0;
  } catch (error) {
    console.error('[Audit] Failed to log entry:', error);
    return false;
  }
}

/**
 * Get audit history for a specific space
 * @param db D1Database instance
 * @param spaceId Space ID to get history for
 * @param limit Max number of records to return
 */
export async function getSpaceAuditHistory(
  db: D1Database,
  spaceId: number,
  limit: number = 50
) {
  try {
    const { results } = await db.prepare(`
      SELECT * FROM spaces_audit_log
      WHERE space_id = ?
      ORDER BY changed_at DESC
      LIMIT ?
    `).bind(spaceId, limit).all();

    return results.map((row: any) => ({
      ...row,
      old_values: row.old_values ? JSON.parse(row.old_values) : null,
      new_values: row.new_values ? JSON.parse(row.new_values) : null,
    }));
  } catch (error) {
    console.error('[Audit] Failed to get history:', error);
    return [];
  }
}

/**
 * Get all payment-related audit entries (claimed/refunded)
 * @param db D1Database instance
 * @param limit Max number of records to return
 */
export async function getPaymentAuditLog(
  db: D1Database,
  limit: number = 100
) {
  try {
    const { results } = await db.prepare(`
      SELECT * FROM spaces_audit_log
      WHERE action IN ('claimed', 'refunded')
      ORDER BY changed_at DESC
      LIMIT ?
    `).bind(limit).all();

    return results.map((row: any) => ({
      ...row,
      old_values: row.old_values ? JSON.parse(row.old_values) : null,
      new_values: row.new_values ? JSON.parse(row.new_values) : null,
    }));
  } catch (error) {
    console.error('[Audit] Failed to get payment log:', error);
    return [];
  }
}

/**
 * Get audit entries for a specific time range
 * @param db D1Database instance
 * @param startDate Start datetime (ISO format)
 * @param endDate End datetime (ISO format)
 */
export async function getAuditByDateRange(
  db: D1Database,
  startDate: string,
  endDate: string
) {
  try {
    const { results } = await db.prepare(`
      SELECT * FROM spaces_audit_log
      WHERE changed_at BETWEEN ? AND ?
      ORDER BY changed_at DESC
    `).bind(startDate, endDate).all();

    return results.map((row: any) => ({
      ...row,
      old_values: row.old_values ? JSON.parse(row.old_values) : null,
      new_values: row.new_values ? JSON.parse(row.new_values) : null,
    }));
  } catch (error) {
    console.error('[Audit] Failed to get audit by date range:', error);
    return [];
  }
}

/**
 * Calculate differences between old and new space values
 * Useful for showing what changed in audit logs
 */
export function calculateSpaceDiff(
  oldSpace: Record<string, any>,
  newSpace: Record<string, any>
): Record<string, { old: any; new: any }> {
  const diff: Record<string, { old: any; new: any }> = {};

  // Check all keys in both objects
  const allKeys = new Set([
    ...Object.keys(oldSpace || {}),
    ...Object.keys(newSpace || {}),
  ]);

  for (const key of allKeys) {
    const oldValue = oldSpace?.[key];
    const newValue = newSpace?.[key];

    // Only include if values differ
    if (oldValue !== newValue) {
      diff[key] = { old: oldValue, new: newValue };
    }
  }

  return diff;
}
