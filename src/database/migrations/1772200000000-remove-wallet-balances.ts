import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveWalletBalances1772200000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const hasWalletBalances = await queryRunner.hasTable('wallet_balances');
    const hasAccounts = await queryRunner.hasTable('accounts');
    const hasAccountBalances = await queryRunner.hasTable('account_balances');

    if (!hasWalletBalances) {
      return;
    }

    if (!hasAccounts || !hasAccountBalances) {
      return;
    }

    await queryRunner.query(`
      WITH wallet_balance_source AS (
        SELECT
          wb.*,
          w."userId" AS owner_id,
          md5(wb."walletId"::text || wb.currency::text || 'wallet-account') AS digest
        FROM wallet_balances wb
        INNER JOIN wallets w ON w.id = wb."walletId"
      )
      INSERT INTO accounts (
        id,
        "walletId",
        account_code,
        "ownerType",
        "ownerId",
        currency,
        type,
        status,
        created_at,
        updated_at,
        version
      )
      SELECT
        (
          substr(src.digest, 1, 8) || '-' ||
          substr(src.digest, 9, 4) || '-' ||
          substr(src.digest, 13, 4) || '-' ||
          substr(src.digest, 17, 4) || '-' ||
          substr(src.digest, 21, 12)
        )::uuid AS id,
        src."walletId",
        LEFT('WALLET-' || src.currency::text || '-' || substr(src.digest, 1, 12), 30),
        'USER',
        src.owner_id,
        src.currency,
        'WALLET',
        'ACTIVE',
        COALESCE(src.created_at, NOW()),
        NOW(),
        1
      FROM wallet_balance_source src
      LEFT JOIN accounts a
        ON a."walletId" = src."walletId"
       AND a.currency = src.currency
       AND a.type = 'WALLET'
      WHERE a.id IS NULL;
    `);

    await queryRunner.query(`
      INSERT INTO account_balances (
        id,
        "accountId",
        available,
        locked,
        created_at,
        updated_at,
        version
      )
      SELECT
        (
          substr(md5(a.id::text || 'account-balance'), 1, 8) || '-' ||
          substr(md5(a.id::text || 'account-balance'), 9, 4) || '-' ||
          substr(md5(a.id::text || 'account-balance'), 13, 4) || '-' ||
          substr(md5(a.id::text || 'account-balance'), 17, 4) || '-' ||
          substr(md5(a.id::text || 'account-balance'), 21, 12)
        )::uuid AS id,
        a.id,
        COALESCE(wb.balance, 0),
        COALESCE(wb."lockedBalance", 0),
        COALESCE(wb.created_at, NOW()),
        NOW(),
        1
      FROM wallet_balances wb
      INNER JOIN accounts a
        ON a."walletId" = wb."walletId"
       AND a.currency = wb.currency
       AND a.type = 'WALLET'
      LEFT JOIN account_balances ab ON ab."accountId" = a.id
      WHERE ab.id IS NULL;
    `);

    await queryRunner.query(`DROP TABLE IF EXISTS wallet_balances`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasWalletBalances = await queryRunner.hasTable('wallet_balances');
    const hasAccounts = await queryRunner.hasTable('accounts');
    const hasAccountBalances = await queryRunner.hasTable('account_balances');

    if (!hasWalletBalances) {
      await queryRunner.query(`
        CREATE TABLE wallet_balances (
          id uuid PRIMARY KEY,
          created_at timestamptz NOT NULL DEFAULT NOW(),
          updated_at timestamptz NOT NULL DEFAULT NOW(),
          deleted_at timestamptz NULL,
          version integer NOT NULL DEFAULT 1,
          created_by varchar(36) NULL,
          updated_by varchar(36) NULL,
          "walletId" uuid NOT NULL,
          currency varchar(3) NOT NULL,
          balance numeric(18,2) NOT NULL DEFAULT 0,
          "lockedBalance" numeric(18,2) NOT NULL DEFAULT 0
        );
      `);

      await queryRunner.query(`
        ALTER TABLE wallet_balances
        ADD CONSTRAINT wallet_balances_wallet_currency_uniq UNIQUE ("walletId", currency);
      `);

      await queryRunner.query(`
        ALTER TABLE wallet_balances
        ADD CONSTRAINT wallet_balances_wallet_fk
        FOREIGN KEY ("walletId") REFERENCES wallets(id) ON DELETE CASCADE;
      `);
    }

    if (!hasAccounts || !hasAccountBalances) {
      return;
    }

    await queryRunner.query(`
      INSERT INTO wallet_balances (
        id,
        "walletId",
        currency,
        balance,
        "lockedBalance",
        created_at,
        updated_at,
        version
      )
      SELECT
        (
          substr(md5(a.id::text || 'wallet-balance'), 1, 8) || '-' ||
          substr(md5(a.id::text || 'wallet-balance'), 9, 4) || '-' ||
          substr(md5(a.id::text || 'wallet-balance'), 13, 4) || '-' ||
          substr(md5(a.id::text || 'wallet-balance'), 17, 4) || '-' ||
          substr(md5(a.id::text || 'wallet-balance'), 21, 12)
        )::uuid AS id,
        a."walletId",
        a.currency::text,
        COALESCE(ab.available, 0),
        COALESCE(ab.locked, 0),
        COALESCE(ab.created_at, NOW()),
        NOW(),
        1
      FROM accounts a
      INNER JOIN account_balances ab ON ab."accountId" = a.id
      LEFT JOIN wallet_balances wb
        ON wb."walletId" = a."walletId"
       AND wb.currency = a.currency::text
      WHERE a.type = 'WALLET'
        AND a."walletId" IS NOT NULL
        AND wb.id IS NULL;
    `);
  }
}
