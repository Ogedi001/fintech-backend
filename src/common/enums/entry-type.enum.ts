/**
 * Entry Type Enum
 *
 * Classifies the type of ledger entry for reporting and categorization.
 * Used to differentiate between various financial movements in the system.
 */
export enum EntryType {
  /**
   * Money being deposited into an account
   */
  DEPOSIT = 'DEPOSIT',

  /**
   * Money being withdrawn from an account
   */
  WITHDRAWAL = 'WITHDRAWAL',

  /**
   * Transfer between accounts within the system
   */
  TRANSFER = 'TRANSFER',

  /**
   * Fees charged (transaction fees, service charges, etc.)
   */
  FEE = 'FEE',

  /**
   * Reversal of a previous entry
   */
  REVERSAL = 'REVERSAL',

  /**
   * Manual adjustment by authorized personnel
   */
  ADJUSTMENT = 'ADJUSTMENT',

  /**
   * Interest credited to an account
   */
  INTEREST = 'INTEREST',

  /**
   * Dividend or profit sharing
   */
  DIVIDEND = 'DIVIDEND',

  /**
   * Refund of previous transaction
   */
  REFUND = 'REFUND',

  /**
   * Currency exchange conversion
   */
  FX_CONVERSION = 'FX_CONVERSION',

  /**
   * Funds held as collateral or security
   */
  COLLATERAL = 'COLLATERAL',

  /**
   * Settlement payment
   */
  SETTLEMENT = 'SETTLEMENT',
}
