import {
  Repository,
  FindOptionsWhere,
  In,
  DeepPartial,
  QueryRunner,
  SelectQueryBuilder,
  DataSource,
} from 'typeorm';
import { BaseEntity } from './base.entity';
import {
  IPaginationMeta,
  IPaginatedResult,
  IQueryOptions,
  IOptimisticLockOptions,
  IBulkOperationResult,
  ISortOptions,
} from '../types/repository.types';
import { BadRequestException, ConflictException, InternalServerException } from '../exceptions';
import { errorCodes } from 'fastify';

/**
 * World-Class Base Repository for Fintech Applications
 *
 * Features:
 * - Type-safe generic CRUD operations
 * - Soft delete support (withDeleted flag)
 * - Transaction/QueryRunner support for atomic operations
 * - Optimistic locking for concurrent updates
 * - Comprehensive pagination with metadata
 * - Bulk operations for performance
 * - Query builder with fluent interface
 * - Proper error handling with typed exceptions
 * - Audit trail support
 */
export abstract class BaseRepository<T extends BaseEntity> {
  protected readonly entityName: string;
  protected readonly alias: string;

  constructor(protected readonly repository: Repository<T>) {
    this.entityName = repository.metadata.name || 'Entity';
    this.alias = this.entityName.toLowerCase().replace(/entity$/i, '');
  }

  // ============================================
  // TRANSACTION SUPPORT
  // ============================================

  async withTransaction<R>(
    callback: (queryRunner: QueryRunner) => Promise<R>,
    dataSource?: DataSource,
  ): Promise<R> {
    const qr = await this.getQueryRunner(dataSource);

    await qr.startTransaction();

    try {
      const result = await callback(qr);
      await qr.commitTransaction();
      return result;
    } catch (error) {
      await qr.rollbackTransaction();
      throw this.handleError(error);
    } finally {
      await qr.release();
    }
  }

  async getQueryRunner(dataSource?: DataSource): Promise<QueryRunner> {
    const qr = dataSource
      ? dataSource.createQueryRunner()
      : this.repository.manager.connection.createQueryRunner();
    await qr.connect();
    return qr;
  }

  // ============================================
  // CRUD OPERATIONS - READ
  // ============================================

  async findById(
    id: string,
    options?: { withDeleted?: boolean; queryRunner?: QueryRunner },
  ): Promise<T | null> {
    const manager = options?.queryRunner?.manager || this.repository.manager;

    return manager.findOne(this.repository.target, {
      where: { id } as FindOptionsWhere<T>,
      withDeleted: options?.withDeleted ?? false,
    });
  }

  async findByIds(
    ids: string[],
    options?: { withDeleted?: boolean; queryRunner?: QueryRunner },
  ): Promise<T[]> {
    if (ids.length === 0) {
      return [];
    }

    const manager = options?.queryRunner?.manager || this.repository.manager;

    return manager.find(this.repository.target, {
      where: { id: In(ids) } as FindOptionsWhere<T>,
      withDeleted: options?.withDeleted ?? false,
      order: { createdAt: 'ASC' } as any,
    });
  }

  async findOne(options: IQueryOptions<T> = {}): Promise<T | null> {
    const {
      withDeleted = false,
      where,
      relations,
      select,
      queryRunner,
      cache,
    } = options;
    const manager = queryRunner?.manager || this.repository.manager;

    return manager.findOne(this.repository.target, {
      where,
      relations,
      select: select as any,
      withDeleted,
      cache,
    });
  }

  async exists(
    id: string,
    options?: { withDeleted?: boolean; queryRunner?: QueryRunner },
  ): Promise<boolean> {
    const entity = await this.findById(id, options);
    return entity !== null;
  }

  async existsBy(
    where: FindOptionsWhere<T>,
    options?: { queryRunner?: QueryRunner },
  ): Promise<boolean> {
    const count = await this.count({
      where,
      queryRunner: options?.queryRunner,
    });
    return count > 0;
  }

  // ============================================
  // PAGINATION
  // ============================================

  async findAll(options: IQueryOptions<T> = {}): Promise<IPaginatedResult<T>> {
    const {
      pagination,
      sort,
      where,
      relations,
      select,
      queryRunner,
      cache,
      withDeleted = false,
    } = options;

    const { page = 1, limit = 10, maxLimit = 100, offset } = pagination || {};
    const actualLimit = Math.min(limit, maxLimit);
    const skip = offset ?? (page - 1) * actualLimit;

    const manager = queryRunner?.manager || this.repository.manager;

    const queryBuilder = manager.createQueryBuilder(
      this.repository.target,
      this.alias,
    );

    if (where) queryBuilder.where(where as any);
    if (relations)
      relations.forEach((r) =>
        queryBuilder.leftJoinAndSelect(`${this.alias}.${r}`, r),
      );
    if (withDeleted) queryBuilder.withDeleted();
    if (cache) queryBuilder.cache(cache);

    this.applySorting(queryBuilder, sort);

    const totalItems = await queryBuilder.getCount();
    const items = await queryBuilder.skip(skip).take(actualLimit).getMany();

    const totalPages = Math.ceil(totalItems / actualLimit);
    const paginationMeta: IPaginationMeta = {
      page,
      limit: actualLimit,
      totalItems,
      totalPages,
      itemCount: items.length,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };

    return { items, pagination: paginationMeta };
  }

  async findMany(options: IQueryOptions<T> = {}): Promise<T[]> {
    const {
      where,
      relations,
      select,
      queryRunner,
      cache,
      withDeleted = false,
      sort,
    } = options;
    const manager = queryRunner?.manager || this.repository.manager;

    const queryBuilder = manager.createQueryBuilder(
      this.repository.target,
      this.alias,
    );

    if (where) queryBuilder.where(where as any);
    if (relations)
      relations.forEach((r) =>
        queryBuilder.leftJoinAndSelect(`${this.alias}.${r}`, r),
      );
    if (withDeleted) queryBuilder.withDeleted();
    if (cache) queryBuilder.cache(cache);

    this.applySorting(queryBuilder, sort);

    return queryBuilder.getMany();
  }

  async findByCursor(
    cursor: string,
    limit: number,
    options: Omit<IQueryOptions<T>, 'pagination'> = {},
  ): Promise<{ items: T[]; nextCursor: string | null }> {
    const {
      where,
      relations,
      select,
      queryRunner,
      withDeleted = false,
    } = options;
    const manager = queryRunner?.manager || this.repository.manager;

    const findOptions: any = {
      where: { ...where, id: cursor },
      relations,
      select: select as any,
      withDeleted,
      take: limit,
      order: { createdAt: 'ASC', id: 'ASC' } as any,
    };

    const items = await manager.find(this.repository.target, findOptions);
    const nextCursor =
      items.length === limit ? items[items.length - 1].id : null;
    return { items, nextCursor };
  }

  // ============================================
  // CRUD OPERATIONS - WRITE
  // ============================================

  async create(
    data: DeepPartial<T>,
    options?: { queryRunner?: QueryRunner; createdBy?: string },
  ): Promise<T> {
    const manager = options?.queryRunner?.manager || this.repository.manager;
    const entity = this.repository.create(data);

    if (options?.createdBy) {
      (entity as any).createdBy = options.createdBy;
    }

    return manager.save(this.repository.target, entity) as Promise<T>;
  }

  async createMany(
    entities: DeepPartial<T>[],
    options?: { queryRunner?: QueryRunner; createdBy?: string },
  ): Promise<IBulkOperationResult<T>> {
    if (entities.length === 0) {
      return { generatedMaps: [], affected: 0, raw: [] };
    }

    const manager = options?.queryRunner?.manager || this.repository.manager;

    const entityInstances = entities.map((data) => {
      const entity = this.repository.create(data);
      if (options?.createdBy) {
        (entity as any).createdBy = options.createdBy;
      }
      return entity;
    });

    const result = await manager.save(this.repository.target, entityInstances);

    return {
      generatedMaps: result as T[],
      affected: entityInstances.length,
      raw: [],
    };
  }

  async update(
    id: string,
    data: Partial<T>,
    options?: IOptimisticLockOptions & {
      queryRunner?: QueryRunner;
      updatedBy?: string;
    },
  ): Promise<T | null> {
    const { expectedVersion, queryRunner, updatedBy } = options || {};

    if (queryRunner) {
      return this.updateWithRunner(
        id,
        data,
        queryRunner,
        expectedVersion,
        updatedBy,
      );
    }

    return this.withTransaction(async (qr) => {
      return this.updateWithRunner(id, data, qr, expectedVersion, updatedBy);
    });
  }

  private async updateWithRunner(
    id: string,
    data: Partial<T>,
    queryRunner: QueryRunner,
    expectedVersion?: number,
    updatedBy?: string,
  ): Promise<T | null> {
    const manager = queryRunner.manager;

    const findOptions: any = { where: { id } as FindOptionsWhere<T> };
    if (expectedVersion !== undefined) {
      findOptions.lock = { mode: 'optimistic', version: expectedVersion };
    }

    const current = await manager.findOne(this.repository.target, findOptions);

    if (!current) {
      return null;
    }

    const updated = Object.assign(current, data);

    if (updatedBy) {
      (updated as any).updatedBy = updatedBy;
    }

    (updated as any).version = (current as any).version + 1;

    return manager.save(this.repository.target, updated) as Promise<T>;
  }

  async updateBy(
    where: FindOptionsWhere<T>,
    data: Partial<T>,
    options?: { queryRunner?: QueryRunner; updatedBy?: string },
  ): Promise<number> {
    const { queryRunner, updatedBy } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const updateData: any = { ...data };
    if (updatedBy) {
      updateData.updatedBy = updatedBy;
    }

    const result = await manager.update(
      this.repository.target,
      where,
      updateData,
    );
    return result.affected || 0;
  }

  async save(
    entity: DeepPartial<T>,
    options?: { queryRunner?: QueryRunner },
  ): Promise<T> {
    const manager = options?.queryRunner?.manager || this.repository.manager;
    return manager.save(this.repository.target, entity) as Promise<T>;
  }

  async saveMany(
    entities: DeepPartial<T>[],
    options?: { queryRunner?: QueryRunner },
  ): Promise<IBulkOperationResult<T>> {
    if (entities.length === 0) {
      return { generatedMaps: [], affected: 0, raw: [] };
    }

    const manager = options?.queryRunner?.manager || this.repository.manager;
    const result = await manager.save(this.repository.target, entities);

    return {
      generatedMaps: result as T[],
      affected: entities.length,
      raw: [],
    };
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  async softDelete(
    id: string,
    options?: { queryRunner?: QueryRunner; deletedBy?: string },
  ): Promise<boolean> {
    const { queryRunner, deletedBy } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const entity = await manager.findOne(this.repository.target, {
      where: { id } as FindOptionsWhere<T>,
    });

    if (!entity) {
      return false;
    }

    (entity as any).deletedAt = new Date();
    if (deletedBy) {
      (entity as any).updatedBy = deletedBy;
    }

    await manager.save(this.repository.target, entity);
    return true;
  }

  async restore(
    id: string,
    options?: { queryRunner?: QueryRunner; restoredBy?: string },
  ): Promise<boolean> {
    const { queryRunner, restoredBy } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const entity = await manager.findOne(this.repository.target, {
      where: { id } as FindOptionsWhere<T>,
      withDeleted: true,
    });

    if (!entity || !(entity as any).deletedAt) {
      return false;
    }

    (entity as any).deletedAt = null;
    if (restoredBy) {
      (entity as any).updatedBy = restoredBy;
    }

    await manager.save(this.repository.target, entity);
    return true;
  }

  async delete(
    id: string,
    options?: { queryRunner?: QueryRunner },
  ): Promise<boolean> {
    const { queryRunner } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const result = await manager.delete(this.repository.target, {
      id,
    } as FindOptionsWhere<T>);
    return (result.affected || 0) > 0;
  }

  async deleteBy(
    where: FindOptionsWhere<T>,
    options?: { queryRunner?: QueryRunner },
  ): Promise<number> {
    const { queryRunner } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const result = await manager.delete(this.repository.target, where);
    return result.affected || 0;
  }

  // ============================================
  // COUNT OPERATIONS
  // ============================================

  async count(
    options: Omit<IQueryOptions<T>, 'pagination' | 'sort'> = {},
  ): Promise<number> {
    const { where, queryRunner, withDeleted = false, cache } = options;
    const manager = queryRunner?.manager || this.repository.manager;

    return manager.count(this.repository.target, {
      where,
      withDeleted,
      cache,
    });
  }

  async countDistinct(
    column: keyof T | string,
    options: Omit<IQueryOptions<T>, 'pagination' | 'sort'> = {},
  ): Promise<number> {
    const { where, queryRunner, withDeleted = false } = options;
    const manager = queryRunner?.manager || this.repository.manager;

    const queryBuilder = manager
      .createQueryBuilder(this.repository.target, this.alias)
      .select(`COUNT(DISTINCT ${this.alias}.${String(column)})`, 'count');

    if (where) queryBuilder.where(where as any);
    if (withDeleted) queryBuilder.withDeleted();

    const result = await queryBuilder.getRawOne();
    return parseInt(result?.count || '0', 10);
  }

  // ============================================
  // QUERY BUILDER HELPERS
  // ============================================

  createQueryBuilder(options?: {
    queryRunner?: QueryRunner;
  }): SelectQueryBuilder<T> {
    const manager = options?.queryRunner?.manager || this.repository.manager;
    return manager.createQueryBuilder(this.repository.target, this.alias);
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<T>,
    sort?: ISortOptions<T> | ISortOptions<T>[],
  ): void {
    if (!sort) {
      queryBuilder.orderBy(`${this.alias}.createdAt`, 'DESC');
      return;
    }

    const sorts = Array.isArray(sort) ? sort : [sort];

    for (const s of sorts) {
      queryBuilder.addOrderBy(`${this.alias}.${String(s.field)}`, s.direction);
    }
  }

  // ============================================
  // AGGREGATE OPERATIONS
  // ============================================

  async sum(
    column: keyof T | string,
    where?: FindOptionsWhere<T>,
    options?: { queryRunner?: QueryRunner; withDeleted?: boolean },
  ): Promise<string> {
    const { queryRunner, withDeleted = false } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const queryBuilder = manager
      .createQueryBuilder(this.repository.target, this.alias)
      .select(`SUM(${this.alias}.${String(column)})`, 'sum');

    if (where) queryBuilder.where(where as any);
    if (withDeleted) queryBuilder.withDeleted();

    const result = await queryBuilder.getRawOne();
    return result?.sum || '0';
  }

  async min(
    column: keyof T | string,
    where?: FindOptionsWhere<T>,
    options?: { queryRunner?: QueryRunner; withDeleted?: boolean },
  ): Promise<any> {
    const { queryRunner, withDeleted = false } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const queryBuilder = manager
      .createQueryBuilder(this.repository.target, this.alias)
      .select(`MIN(${this.alias}.${String(column)})`, 'min');

    if (where) queryBuilder.where(where as any);
    if (withDeleted) queryBuilder.withDeleted();

    const result = await queryBuilder.getRawOne();
    return result?.min;
  }

  async max(
    column: keyof T | string,
    where?: FindOptionsWhere<T>,
    options?: { queryRunner?: QueryRunner; withDeleted?: boolean },
  ): Promise<any> {
    const { queryRunner, withDeleted = false } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const queryBuilder = manager
      .createQueryBuilder(this.repository.target, this.alias)
      .select(`MAX(${this.alias}.${String(column)})`, 'max');

    if (where) queryBuilder.where(where as any);
    if (withDeleted) queryBuilder.withDeleted();

    const result = await queryBuilder.getRawOne();
    return result?.max;
  }

  async avg(
    column: keyof T | string,
    where?: FindOptionsWhere<T>,
    options?: { queryRunner?: QueryRunner; withDeleted?: boolean },
  ): Promise<string> {
    const { queryRunner, withDeleted = false } = options || {};
    const manager = queryRunner?.manager || this.repository.manager;

    const queryBuilder = manager
      .createQueryBuilder(this.repository.target, this.alias)
      .select(`AVG(${this.alias}.${String(column)})`, 'avg');

    if (where) queryBuilder.where(where as any);
    if (withDeleted) queryBuilder.withDeleted();

    const result = await queryBuilder.getRawOne();
    return result?.avg || '0';
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  getRepository(): Repository<T> {
    return this.repository;
  }

  getMetadata() {
    return this.repository.metadata;
  }

  clone(entity: T): T {
    return Object.assign(Object.create(Object.getPrototypeOf(entity)), entity);
  }

  getChanges(entity: T): Partial<T> {
    const original = this.repository.create(entity);
    const current = entity;
    const changes: any = {};

    for (const key of Object.keys(current)) {
      if (['id', 'createdAt', 'updatedAt'].includes(key)) continue;
      const origVal = (original as any)[key];
      const currVal = (current as any)[key];
      if (JSON.stringify(origVal) !== JSON.stringify(currVal)) {
        changes[key] = currVal;
      }
    }

    return changes;
  }

  toPlain(entity: T): Record<string, unknown> {
    const plain: Record<string, unknown> = {};
    const keys = Object.keys(entity) as Array<keyof T>;
    for (const key of keys) {
      plain[key as string] = entity[key];
    }
    return plain;
  }

  async reload(entity: T, queryRunner?: QueryRunner): Promise<T> {
    const manager = queryRunner?.manager || this.repository.manager;
    const fresh = await manager.findOne(this.repository.target, {
      where: { id: entity.id } as FindOptionsWhere<T>,
    });

    if (!fresh) {
      throw new Error(`Entity with id ${entity.id} not found`);
    }

    Object.assign(entity, fresh);
    return entity;
  }

  protected handleError(error: unknown): never {
    // TypeORM / Postgres errors
    if (error && typeof error === 'object' && 'code' in error) {
      const pgError = error as any;
      const code = pgError.code as string;

      switch (code) {
        /**
         * UNIQUE VIOLATION
         * e.g. duplicate idempotencyKey, email, reference
         */
        case '23505':
          throw new ConflictException(
            'DUPLICATE_ENTRY',
            pgError.detail || `${this.entityName} already exists`,
          );

        /**
         * FOREIGN KEY VIOLATION
         * e.g. walletId, userId not found
         */
        case '23503':
          throw new BadRequestException(
            'INVALID_REFERENCE',
            pgError.detail || `Invalid reference in ${this.entityName}`,
          );

        /**
         * NOT NULL VIOLATION
         */
        case '23502':
          throw new BadRequestException(
            'MISSING_REQUIRED_FIELD',
            `Required field "${pgError.column}" is missing`,
          );

        /**
         * CHECK CONSTRAINT VIOLATION
         * e.g. balance < 0, invalid status transition
         */
        case '23514':
          throw new BadRequestException(
            'CONSTRAINT_VIOLATION',
            pgError.detail || 'Database constraint violated',
          );

        /**
         * SERIALIZATION FAILURE / DEADLOCK
         * Happens under high concurrency
         */
        case '40001':
        case '40P01':
          throw new ConflictException(
            'CONCURRENT_MODIFICATION',
            'Concurrent update detected. Please retry.',
          );
      }
    }

    // Already a known application exception → rethrow
    if (
      error instanceof ConflictException ||
      error instanceof BadRequestException ||
      error instanceof InternalServerException
    ) {
      throw error;
    }

    // Unknown / unexpected error
    throw new InternalServerException(
      'DATABASE_ERROR',
      `Unexpected database error in ${this.entityName}`,
    );
  }

  
  async query(
    sql: string,
    parameters?: any[],
    queryRunner?: QueryRunner,
  ): Promise<any> {
    const manager = queryRunner?.manager || this.repository.manager;
    return manager.query(sql, parameters);
  }

  async truncate(queryRunner?: QueryRunner): Promise<void> {
    const manager = queryRunner?.manager || this.repository.manager;
    await manager.clear(this.repository.target);
  }
}
