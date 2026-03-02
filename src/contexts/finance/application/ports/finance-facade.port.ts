import { Currency } from 'src/common/enums/currency.enum';
import { TransactionEntity } from 'src/contexts/finance/infrastructure/persistence/transactions/entities/transaction.entity';
import { WalletEntity } from 'src/contexts/finance/infrastructure/persistence/wallets/entities/wallet.entity';

export type TransactionViewer = {
  id: string;
  role?: string | { name?: string };
};

export interface FinanceFacadePort {
  getMyWallet(userId: string): Promise<WalletEntity>;
  getRates(base: Currency): Promise<Record<string, number>>;
  listTransactions(userId: string): Promise<TransactionEntity[]>;
  getTransactionById(
    transactionId: string,
    viewer: TransactionViewer,
  ): Promise<TransactionEntity>;
  getBalance(
    userId: string,
    currency: Currency,
  ): Promise<{
    walletId: string;
    accountId: string;
    currency: Currency;
    balance: string;
    lockedBalance: string;
  }>;
  fundWallet(
    userId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity>;
  withdrawWallet(
    userId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity>;
  convert(
    from: Currency,
    to: Currency,
    amount: string,
  ): Promise<{
    rate: string;
    fromAmount: string;
    toAmount: string;
    base?: Currency;
    target?: Currency;
    validUntil?: Date;
  }>;
  trade(
    userId: string,
    fromCurrency: Currency,
    toCurrency: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity>;
  transfer(
    senderUserId: string,
    receiverUserId: string,
    currency: Currency,
    amount: string,
    idempotencyKey: string,
  ): Promise<TransactionEntity>;
}
