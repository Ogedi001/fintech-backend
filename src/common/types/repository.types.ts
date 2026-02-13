/**
 * Repository Types - Fintech Grade Type Definitions
 * Provides comprehensive type safety for repository operations
 */

import {
  FindOptionsWhere,
  DeepPartial,
  ObjectLiteral,
  QueryRunner,
} from 'typeorm';

/**
 * Pagination metadata interface
 */
export interface IPaginationMeta {
  /** Current page number (1-indexed) */
  page: number;
  /** Items per page */
  limit: number;
  /** Total items in dataset */
  totalItems: number;
  /** Total number of pages */
  totalPages: number;
  /** Current page item count */
  itemCount: number;
  /** Has next page */
  hasNextPage: boolean;
  /** Has previous page */
  hasPreviousPage: boolean;
}

/**
 * Paginated result interface
 */
export interface IPaginatedResult<T> {
  /** Array of items for current page */
  items: T[];
  /** Pagination metadata */
  pagination: IPaginationMeta;
}

/**
 * Soft delete options
 */
export interface ISoftDeleteOptions {
  /** Whether to include soft-deleted records */
  withDeleted?: boolean;
  /** Soft delete date filter */
  deletedAt?: Date | { $gte?: Date; $lte?: Date };
}

/**
 * Pagination options
 */
export interface IPaginationOptions {
  /** Page number (1-indexed, defaults to 1) */
  page?: number;
  /** Items per page (defaults to 10) */
  limit?: number;
  /** Maximum limit cap to prevent over-fetching */
  maxLimit?: number;
  /** Offset alternative to page (for cursor-based pagination) */
  offset?: number;
}

/**
 * Sort options
 */
export interface ISortOptions<T> {
  /** Field to sort by */
  field: keyof T | string;
  /** Sort direction */
  direction: 'ASC' | 'DESC';
}

/**
 * Query options combining all filters
 */
export interface IQueryOptions<
  T extends ObjectLiteral,
> extends ISoftDeleteOptions {
  /** Pagination settings */
  pagination?: IPaginationOptions;
  /** Sort settings */
  sort?: ISortOptions<T> | ISortOptions<T>[];
  /** Additional where conditions */
  where?: FindOptionsWhere<T>;
  /** Relations to eager load */
  relations?: string[];
  /** Select specific columns */
  select?: (keyof T | string)[];
  /** Cache query result */
  cache?: boolean | number;
  /** Transaction reference */
  queryRunner?: QueryRunner;
}

/**
 * Transaction context for atomic operations
 */
export interface ITransactionContext {
  /** Query runner for the transaction */
  queryRunner: QueryRunner;
  /** Transaction ID for logging */
  transactionId: string;
}

/**
 * Optimistic locking options
 */
export interface IOptimisticLockOptions {
  /** Expected version number (throws if mismatch) */
  expectedVersion?: number;
  /** Retry configuration */
  retry?: {
    /** Maximum retry attempts */
    maxAttempts: number;
    /** Delay between retries (ms) */
    delayMs: number;
  };
}

/**
 * Bulk operation result
 */
export interface IBulkOperationResult<T> {
  /** Successfully created/updated entities */
  generatedMaps: T[];
  /** Affected count */
  affected: number | null;
  /** Raw results from database */
  raw: unknown[];
}

/**
 * Idempotency key lookup result
 */
export interface IIdempotencyResult<T> {
  /** Whether a record was found */
  found: boolean;
  /** The existing record (if found) */
  record?: T;
  /** Idempotency key */
  key: string;
}

/**
 * Audit trail entry for changes
 */
export interface IAuditTrail {
  /** Action performed */
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE' | 'RESTORE';
  /** Entity changes (for updates) */
  changes?: Record<string, { old: unknown; new: unknown }>;
  /** User who performed the action */
  performedBy?: string;
  /** IP address of request */
  ipAddress?: string;
  /** User agent */
  userAgent?: string;
  /** Timestamp */
  timestamp: Date;
}

/**
 * Balance calculation result
 */
export interface IBalanceResult {
  /** Total credits */
  creditTotal: string;
  /** Total debits */
  debitTotal: string;
  /** Net balance */
  balance: string;
  /** Currency of the balance */
  currency: string;
  /** As of timestamp */
  asOf: Date;
}

/**
 * Query builder context for chaining
 * Uses abstract type for QueryBuilder to avoid type value errors
 */
export interface IQueryBuilderContext<T extends ObjectLiteral> {
  /** The query builder instance (typed as any to avoid value reference) */
  builder: any;
  /** Current entity alias */
  alias: string;
  /** Applied conditions */
  conditions: Map<string, unknown>;
  /** Applied relations */
  relations: string[];
}

/**
 * Constructor type for creating entity instances
 */
export type EntityConstructor<T> = new () => T;

/**
 * Repository method signature types
 * Uses generic constraint to ensure type safety
 */
export type FindByIdMethod<T extends ObjectLiteral> = (
  id: string,
  options?: ISoftDeleteOptions,
) => Promise<T | null>;
export type FindByIdsMethod<T extends ObjectLiteral> = (
  ids: string[],
  options?: ISoftDeleteOptions,
) => Promise<T[]>;
export type FindAllMethod<T extends ObjectLiteral> = (
  options?: IQueryOptions<T>,
) => Promise<IPaginatedResult<T>>;
export type CreateMethod<T extends ObjectLiteral> = (
  data: DeepPartial<T>,
) => Promise<T>;
export type UpdateMethod<T extends ObjectLiteral> = (
  id: string,
  data: Partial<T>,
  options?: IOptimisticLockOptions,
) => Promise<T | null>;
export type DeleteMethod<T extends ObjectLiteral> = (
  id: string,
  permanent?: boolean,
) => Promise<boolean>;
export type SaveMethod<T extends ObjectLiteral> = (
  entities: DeepPartial<T> | DeepPartial<T>[],
) => Promise<IBulkOperationResult<T>>;
