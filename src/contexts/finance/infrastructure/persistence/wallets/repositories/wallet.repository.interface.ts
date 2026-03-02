import { QueryRunner } from 'typeorm';
import { WalletEntity } from '../entities/wallet.entity';

export interface IWalletRepository {
  findByUserId(
    userId: string,
    queryRunner?: QueryRunner,
  ): Promise<WalletEntity | null>;

  lockWallet(walletId: string, queryRunner: QueryRunner): Promise<void>;

  save(wallet: WalletEntity, queryRunner?: QueryRunner): Promise<WalletEntity>;
}
