import { Injectable } from '@nestjs/common';
import { SettlementRepository } from '../repositories/settlement.repository';
import { SettlementEntity } from '../entities/settlement.entity';
import { SettlementStatus } from 'src/common/enums/settlement-status.enum';
import { SettlementProvider } from 'src/common/enums/settlement-provider.enum';
import { Currency } from 'src/common/enums/currency.enum';

/**
 * Settlement Service - Handles payment provider integration
 *
 * Manages interactions with external payment gateways:
 * - Initiates settlements with providers
 * - Tracks settlement status
 * - Handles provider webhooks
 * - Reconciles provider responses with transactions
 */
@Injectable()
export class SettlementService {
  constructor(private settlementRepository: SettlementRepository) {}

  /**
   * Create a new settlement record
   */
  async initiateSettlement(
    transactionId: string,
    provider: SettlementProvider,
    externalRef: string,
    amount: string,
    currency: Currency,
    rawResponse?: Record<string, any>,
  ): Promise<SettlementEntity> {
    return this.settlementRepository.create({
      transactionId,
      provider,
      externalRef,
      amount,
      currency,
      status: SettlementStatus.INITIATED,
      rawResponse: rawResponse || {},
    });
  }

  /**
   * Mark settlement as completed
   */
  async markSettled(
    settlementId: string,
    webhookData?: Record<string, any>,
  ): Promise<SettlementEntity | null> {
    return this.settlementRepository.update(settlementId, {
      status: SettlementStatus.SETTLED,
      settledAt: new Date(),
      webhookData,
    } as any);
  }

  /**
   * Mark settlement as failed with reason
   */
  async markFailed(
    settlementId: string,
    failureReason: string,
    webhookData?: Record<string, any>,
  ): Promise<SettlementEntity | null> {
    return this.settlementRepository.update(settlementId, {
      status: SettlementStatus.FAILED,
      failureReason,
      webhookData,
    } as any);
  }

  /**
   * Find settlement by provider reference
   */
  async findByProviderRef(
    externalRef: string,
    provider: SettlementProvider,
  ): Promise<SettlementEntity | null> {
    return this.settlementRepository.findByExternalRef(externalRef, provider);
  }

  /**
   * Get pending settlements for retry
   */
  async getPendingSettlements(
    page = 1,
    limit = 10,
  ): Promise<[SettlementEntity[], number]> {
    return this.settlementRepository.findPendingSettlements(
      (page - 1) * limit,
      limit,
    );
  }

  /**
   * Get settlement status
   */
  async getStatus(settlementId: string): Promise<SettlementStatus | null> {
    const settlement = await this.settlementRepository.findById(settlementId);
    return settlement?.status || null;
  }

  /**
   * Get all settlements for a transaction
   */
  async getTransactionSettlements(
    transactionId: string,
  ): Promise<SettlementEntity[]> {
    return this.settlementRepository.findByTransactionId(transactionId);
  }

  /**
   * Handle provider webhook callback
   */
  async handleProviderCallback(
    externalRef: string,
    provider: SettlementProvider,
    status: SettlementStatus,
    webhookData: Record<string, any>,
  ): Promise<SettlementEntity | null> {
    const settlement = await this.findByProviderRef(externalRef, provider);

    if (!settlement) {
      return null;
    }

    if (status === SettlementStatus.SETTLED) {
      return this.markSettled(settlement.id, webhookData);
    } else if (status === SettlementStatus.FAILED) {
      return this.markFailed(
        settlement.id,
        webhookData?.error_message || 'Unknown error',
        webhookData,
      );
    }

    return settlement;
  }

  /**
   * Get settlements by status
   */
  async getByStatus(
    status: SettlementStatus,
    page = 1,
    limit = 10,
  ): Promise<[SettlementEntity[], number]> {
    return this.settlementRepository.findByStatus(
      status,
      (page - 1) * limit,
      limit,
    );
  }

  /**
   * Get provider reconciliation report
   */
  async getProviderReport(
    provider: SettlementProvider,
    startDate: Date,
    endDate: Date,
  ): Promise<{
    settlements: SettlementEntity[];
    totalAmount: string;
    settled: number;
    failed: number;
  }> {
    const settlements =
      await this.settlementRepository.findSettlementsByProvider(
        provider,
        startDate,
        endDate,
      );

    let totalAmount = '0';
    let settledCount = 0;
    let failedCount = 0;

    for (const settlement of settlements) {
      if (settlement.status === SettlementStatus.SETTLED) {
        totalAmount = (
          parseFloat(totalAmount) + parseFloat(settlement.amount)
        ).toFixed(8);
        settledCount++;
      } else if (settlement.status === SettlementStatus.FAILED) {
        failedCount++;
      }
    }

    return {
      settlements,
      totalAmount,
      settled: settledCount,
      failed: failedCount,
    };
  }
}
