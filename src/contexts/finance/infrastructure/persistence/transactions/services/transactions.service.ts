import { Inject, Injectable } from '@nestjs/common';
import { type ITransactionRepository } from '../repositories/transaction.repository.interface';
import { TransactionEntity } from '../entities/transaction.entity';
import { ForbiddenException, NotFoundException } from 'src/common/exceptions';
import { ErrorCodes } from 'src/common/constants/error-codes';
import { UserRole } from 'src/common/enums/user-role.enum';
import { UserEntity } from 'src/contexts/identity/infrastructure/persistence/users/entities/user.entity';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Injectable()
export class TransactionsService {
  constructor(
    @Inject(ProviderTokens.ITransactionRepository)
    private readonly transactionRepo: ITransactionRepository,
  ) {}

  async findAllForUser(userId: string): Promise<TransactionEntity[]> {
    return this.transactionRepo.findAllByUser(userId);
  }

  async findById(id: string, user: UserEntity): Promise<TransactionEntity> {
    const tx = await this.transactionRepo.findById(id);

    if (!tx) {
      throw new NotFoundException(
        ErrorCodes.TRANSACTION_NOT_FOUND,
        'Transaction not found',
      );
    }

    const role = typeof user.role === 'string' ? user.role : user.role?.name;

    // Owner or admin/support
    if (
      tx.userId !== user.id &&
      role !== UserRole.ADMIN &&
      role !== UserRole.SUPPORT
    ) {
      throw new ForbiddenException(
        ErrorCodes.AUTH_FORBIDDEN,
        'You cannot access this transaction',
      );
    }

    return tx;
  }
}
