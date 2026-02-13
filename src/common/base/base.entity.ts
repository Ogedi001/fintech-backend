import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Column,
  VersionColumn,
  ObjectLiteral,
} from 'typeorm';

/**
 * Base entity for all database entities in the fintech application.
 * Provides common columns with proper typing and audit trail support.
 *
 * Features:
 * - UUID primary key generation
 * - Automatic created/updated timestamps
 * - Soft delete support for compliance
 * - Optimistic locking via version column
 * - Audit trail fields (createdBy, updatedBy)
 */
export abstract class BaseEntity implements ObjectLiteral {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;

  /**
   * Soft delete timestamp - null if not deleted
   * Essential for compliance and audit trails
   */
  @DeleteDateColumn({ type: 'timestamptz', name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  /**
   * Optimistic locking version
   * Incremented on each update, used for concurrent modification detection
   */
  @VersionColumn({ name: 'version' })
  version: number;

  /**
   * User who created this record (UUID reference)
   */
  @Column({ type: 'varchar', length: 36, name: 'created_by', nullable: true })
  createdBy: string | null;

  /**
   * User who last updated this record (UUID reference)
   */
  @Column({ type: 'varchar', length: 36, name: 'updated_by', nullable: true })
  updatedBy: string | null;

  /**
   * Check if entity is soft-deleted
   */
  get isDeleted(): boolean {
    return this.deletedAt !== null && this.deletedAt !== undefined;
  }

  /**
   * Check if entity was recently created (within last 5 minutes)
   */
  get isNew(): boolean {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return this.createdAt > fiveMinutesAgo;
  }
}
