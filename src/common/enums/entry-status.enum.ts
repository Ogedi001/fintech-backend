/**
 * Entry Status Enum
 *
 * Tracks the lifecycle state of ledger entries.
 * Controls the posting workflow for proper accounting controls.
 */
export enum EntryStatus {
  /**
   * Entry is created but not yet posted to the ledger
   * Used for pending transactions or batch processing
   */
  PENDING = 'PENDING',

  /**
   * Entry has been posted and is part of the official ledger
   * This is the normal state for completed entries
   */
  POSTED = 'POSTED',

  /**
   * Entry has been voided and should not affect balances
   * Used for invalid entries that need to be excluded
   */
  VOIDED = 'VOIDED',

  /**
   * Entry has been reversed by a matching entry
   * Used when correcting errors while maintaining audit trail
   */
  REVERSED = 'REVERSED',

  /**
   * Entry is under review by compliance or audit
   */
  UNDER_REVIEW = 'UNDER_REVIEW',

  /**
   * Entry has been frozen due to dispute or investigation
   */
  FROZEN = 'FROZEN',
}
