# Fintech Backend - Technical Architecture & Database Design

**Document Version:** 1.0  
**Last Updated:** February 11, 2026  
**Author:** Senior Fintech Backend Engineer  
**Environment:** Production-Ready NestJS + PostgreSQL

---

## Table of Contents

1. [System Architecture Overview](#system-architecture-overview)
2. [Layered Architecture Pattern](#layered-architecture-pattern)
3. [Entity-Relationship Diagram (ERD)](#entity-relationship-diagram-erd)
4. [Database Schema Design](#database-schema-design)
5. [System Data Flows](#system-data-flows)
6. [Core Module Workflows](#core-module-workflows)
7. [Data Integrity & Compliance](#data-integrity--compliance)

---

## System Architecture Overview

The FX Trading App Backend is built on a **Clean Architecture with Domain-Driven Design (DDD)** principles, emphasizing separation of concerns, testability, and maintainability.

### Architecture Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                    HTTP Layer (REST API)                        │
│                    NestJS Framework                             │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                   Controller Layer                              │
│  (Request Validation, Route Handling, Response Formatting)     │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                   Service Layer                                 │
│   (Business Logic, Orchestration, Transaction Management)      │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                   Domain Layer                                  │
│  (Entity Behavior, Business Rules, Domain-Specific Logic)      │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                Repository Layer                                 │
│   (Data Access, Query Building, ORM Integration)               │
│   Source of Truth: Database Queries                            │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                  Entity Layer                                   │
│      (Data Models, Type Definitions, Relationships)            │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                PostgreSQL Database                              │
│   (Persistent Storage, ACID Compliance, Data Integrity)        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Layered Architecture Pattern

### Request-Response Flow Diagram

```
USER REQUEST
    │
    ▼
┌──────────────────────────────────────────────────────────┐
│ CONTROLLER LAYER                                         │
│ ├─ Route Handling (@Get, @Post, @Put, @Delete)         │
│ ├─ Request Validation (Zod/Class Validator)            │
│ ├─ Guards (JWT, Role-based)                            │
│ ├─ Decorators (@CurrentUser, @Roles)                  │
│ └─ HTTP Response Formatting                            │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│ SERVICE LAYER                                            │
│ ├─ Business Logic Orchestration                         │
│ ├─ Cross-cutting Concerns (Logging, Monitoring)        │
│ ├─ Transaction Management                              │
│ ├─ Workflow Coordination                               │
│ └─ Error Handling & Validation                         │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│ DOMAIN LAYER                                             │
│ ├─ Entity Behavior & Methods                            │
│ ├─ Business Rule Enforcement                           │
│ ├─ Domain-specific Calculations                        │
│ └─ State Transitions                                   │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│ REPOSITORY LAYER (Source of Truth)                      │
│ ├─ Data Access Abstraction                              │
│ ├─ Query Building & Optimization                        │
│ ├─ Index Utilization                                   │
│ ├─ Pagination & Sorting                                │
│ ├─ Transaction Support                                 │
│ ├─ Soft Delete Handling                                │
│ ├─ Optimistic Locking                                  │
│ └─ Bulk Operations                                     │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│ ENTITY LAYER                                             │
│ ├─ TypeORM Decorators (@Entity, @Column)              │
│ ├─ Relationships (@ManyToOne, @OneToMany, @OneToOne) │
│ ├─ Constraints (@Unique, @Index, @Check)             │
│ ├─ Field Definitions & Enumerations                    │
│ └─ Inheritance (BaseEntity)                           │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│ DATABASE LAYER (PostgreSQL)                             │
│ ├─ Tables with ACID Properties                          │
│ ├─ Indexes for Query Optimization                       │
│ ├─ Constraints (PK, FK, UNIQUE, CHECK)                 │
│ ├─ Triggers & Procedures                               │
│ ├─ Transactions & Locks                                │
│ └─ Audit Trail (Soft Deletes)                         │
└──────────────────────────────────────────────────────────┘

RESPONSE RETURNED TO USER
```

### Module Structure

Each module follows the same layered pattern:

```
modules/
├── {module-name}/
│   ├── controllers/
│   │   └── {entity}.controller.ts
│   ├── services/
│   │   └── {entity}.service.ts
│   ├── domain/
│   │   └── {entity}.domain.ts
│   ├── repositories/
│   │   ├── {entity}.repository.ts
│   │   ├── {entity}.repository.interface.ts
│   │   └── {entity}.repository.types.ts
│   ├── entities/
│   │   └── {entity}.entity.ts
│   ├── dto/
│   │   ├── create-{entity}.dto.ts
│   │   ├── update-{entity}.dto.ts
│   │   └── response-{entity}.dto.ts
│   ├── {module-name}.module.ts
│   └── README.md
```

**Current Modules:**

- `accounts/` - Account management and balance tracking
- `auth/` - Authentication & authorization
- `compliance/` - KYC/AML and regulatory compliance
- `fx/` - FX rate management
- `ledger/` - Double-entry ledger accounting (Source of Truth)
- `notifications/` - User notifications
- `roles/` - Role-based access control (RBAC)
- `settlements/` - Payment gateway integration
- `transactions/` - Transaction lifecycle management
- `users/` - User profile management
- `wallets/` - Digital wallet management
- `health/` - Health check endpoint

---

## Entity-Relationship Diagram (ERD)

### Complete System ERD

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         DATABASE ENTITIES                               │
└─────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────┐
                              │    USERS     │ (Source of Identity)
                              ├──────────────┤
                              │ id (PK)      │
                              │ email        │ ◄── UNIQUE
                              │ passwordHash │
                              │ isVerified   │
                              │ status       │ (ENUM: ACTIVE, INACTIVE, SUSPENDED)
                              │ roleId (FK)  │ ─────┐
                              │ lastLoginAt  │      │
                              │ created_at   │      │
                              │ updated_at   │      │
                              │ deleted_at   │      │ (Soft Delete)
                              └──────┬───────┘      │
                                     │              │
                  ┌──────────────────┤──────────────┼──────────┐
                  │                  │              │          │
                  │ (1:1)            │ (1:1)        │          │
                  │ CASCADE          │ CASCADE      │ (1:1)    │
                  │                  │              │          │
                  ▼                  ▼              ▼          ▼
            ┌──────────────┐  ┌──────────────────┐  ┌──────────────────┐
            │   WALLETS    │  │ COMPLIANCE_      │  │    ROLES         │
            │              │  │ PROFILES         │  │                  │
            ├──────────────┤  ├──────────────────┤  ├──────────────────┤
            │ id (PK)      │  │ id (PK)          │  │ id (PK)          │
            │ userId (FK)  │  │ userId (FK)      │  │ name             │ ◄── UNIQUE
            │ status       │  │ tier             │  │ displayName      │
            │ riskLevel    │  │ riskLevel        │  │ description      │
            │ created_at   │  │ bvn              │  │ permissions      │
            │ updated_at   │  │ nin              │  │ scope            │
            │ deleted_at   │  │ passportNumber   │  │ roleLevel        │
            └──────┬───────┘  │ dateOfBirth      │  │ isActive         │
                   │          │ nationality      │  │ isSystemRole     │
                   │ (1:N)     │ amlStatus        │  │ created_at       │
                   │ CASCADE   │ created_at       │  └──────────────────┘
                   │           │ updated_at       │
                   ▼           │ deleted_at       │
            ┌──────────────┐   └──────────────────┘
            │   ACCOUNTS   │
            │              │
            ├──────────────┤
            │ id (PK)      │
            │ walletId(FK) │
            │ accountCode  │ ◄── UNIQUE
            │ accountNum   │ ◄── UNIQUE (Nullable)
            │ ownerType    │
            │ ownerId      │
            │ currency     │
            │ type         │
            │ status       │
            │ lastActivity │
            │ dormantSince │
            │ isDormant    │
            │ holdInfo     │ (JSONB)
            │ created_at   │
            │ updated_at   │
            │ deleted_at   │
            └──────┬───────┘
                   │
                   │ (1:1)
                   │ RESTRICT
                   │
                   ▼
            ┌──────────────────────┐
            │ ACCOUNT_BALANCES     │
            │                      │
            ├──────────────────────┤
            │ id (PK)              │
            │ accountId (FK)       │ ◄── UNIQUE
            │ currency             │
            │ availableBalance     │
            │ pendingBalance       │
            │ totalBalance         │
            │ created_at           │
            │ updated_at           │
            │ deleted_at           │
            └──────────────────────┘

            ┌────────────────────────────────┐
            │      TRANSACTIONS               │  (Transaction Lifecycle)
            │                                │
            ├────────────────────────────────┤
            │ id (PK)                        │
            │ reference                      │ ◄── UNIQUE
            │ walletId (FK) ──────┐          │
            │ userId               │         │
            │ type (ENUM)          │         │
            │ status (ENUM)        │         │
            │ fromCurrency         │         │
            │ toCurrency           │         │
            │ fromAmount           │         │
            │ toAmount             │         │
            │ rate                 │         │
            │ fee                  │         │
            │ idempotencyKey       │ ◄── UNIQUE (userId)
            │ metadata             │ (JSONB) │
            │ completedAt          │         │
            │ created_at           │         │
            │ updated_at           │         │
            │ deleted_at           │         │
            └────────┬───────────────────────┘
                     │
                     │ (1:N)
                     │ RESTRICT
                     │
                     ▼
            ┌─────────────────────────┐
            │   LEDGER_ENTRIES        │
            │                         │   SOURCE OF TRUTH
            │   (Double-Entry         │   (Financial Authority)
            │    Accounting)          │
            ├─────────────────────────┤
            │ id (PK)                 │
            │ transactionId (FK)      │
            │ accountId (FK) ──────┐  │
            │ currency              │  │
            │ amount (POSITIVE)     │  │
            │ direction (DR/CR)     │  │
            │ entryType (ENUM)      │  │
            │ entryStatus (ENUM)    │  │
            │ entrySequence         │  │ ◄── UNIQUE
            │ entryHash             │  │
            │ created_at            │  │
            │ updated_at            │  │
            │ deleted_at            │  │
            └────────┬──────────────┘  │
                     │                 │
                     │ (References)    │
                     │                 │
                     ▼                 ▼
            ┌──────────────────────────────┐
            │        SETTLEMENTS           │
            │                              │
            ├──────────────────────────────┤
            │ id (PK)                      │
            │ transactionId (FK)           │
            │ provider (ENUM)              │
            │ externalRef                  │
            │ amount                       │
            │ currency                     │
            │ status (ENUM)                │
            │ rawResponse (JSONB)          │
            │ webhookData (JSONB)          │
            │ reconciliationStatus (ENUM)  │
            │ created_at                   │
            │ updated_at                   │
            │ deleted_at                   │
            └──────────────────────────────┘

            ┌──────────────────────┐
            │    FX_RATES          │
            │                      │
            ├──────────────────────┤
            │ id (PK)              │
            │ fromCurrency (ENUM)  │
            │ toCurrency (ENUM)    │
            │ rate (DECIMAL)       │
            │ source               │
            │ timestamp            │
            │ expiresAt            │
            │ created_at           │
            │ updated_at           │
            │ deleted_at           │
            └──────────────────────┘
```

### Relationship Matrix

| From Entity | To Entity         | Type      | Cardinality | Constraint            | Cascade  |
| ----------- | ----------------- | --------- | ----------- | --------------------- | -------- |
| User        | Wallet            | OneToOne  | 1:1         | User → Wallet         | CASCADE  |
| User        | ComplianceProfile | OneToOne  | 1:1         | User → Profile        | CASCADE  |
| User        | Role              | ManyToOne | N:1         | User → Role           | RESTRICT |
| Wallet      | Account           | OneToMany | 1:N         | Wallet → Accounts     | CASCADE  |
| Wallet      | Transaction       | OneToMany | 1:N         | Wallet → Transactions | RESTRICT |
| Account     | AccountBalance    | OneToOne  | 1:1         | Account → Balance     | RESTRICT |
| Transaction | LedgerEntry       | OneToMany | 1:N         | TX → Entries          | RESTRICT |
| Transaction | Settlement        | OneToMany | 1:N         | TX → Settlement       | RESTRICT |

---

## Database Schema Design

### Base Entity Definition

All entities inherit from `BaseEntity`:

```typescript
BaseEntity (Abstract)
├── id: UUID (Primary Key, Auto-Generated)
├── createdAt: TIMESTAMPTZ (Audit Trail)
├── updatedAt: TIMESTAMPTZ (Audit Trail)
├── deletedAt: TIMESTAMPTZ | null (Soft Delete)
├── createdBy: string | null (Audit Trail)
├── updatedBy: string | null (Audit Trail)
└── version: int (Optimistic Locking)
```

### Core Tables

#### 1. USERS Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_verified BOOLEAN DEFAULT false,
  status ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE',
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  created_by VARCHAR(255),
  updated_by VARCHAR(255),
  version INTEGER DEFAULT 0,
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_role_id (role_id),
  CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);
```

#### 2. WALLETS Table

```sql
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  status ENUM ('ACTIVE', 'SUSPENDED', 'FROZEN') DEFAULT 'ACTIVE',
  risk_level ENUM ('LOW', 'MEDIUM', 'HIGH') DEFAULT 'LOW',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  created_by VARCHAR(255),
  updated_by VARCHAR(255),
  version INTEGER DEFAULT 0,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_risk_level (risk_level)
);
```

#### 3. ACCOUNTS Table

```sql
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID REFERENCES wallets(id) ON DELETE CASCADE,
  account_code VARCHAR(30) NOT NULL UNIQUE,
  account_number VARCHAR(34),
  owner_type ENUM ('USER', 'SYSTEM') DEFAULT 'USER',
  owner_id UUID,
  currency ENUM ('USD', 'EUR', 'GBP', 'NGN', ...) NOT NULL,
  type ENUM ('WALLET', 'SETTLEMENT', 'TRANSIT') DEFAULT 'WALLET',
  status ENUM ('ACTIVE', 'INACTIVE', 'DORMANT', 'CLOSED') DEFAULT 'ACTIVE',
  last_activity_at TIMESTAMPTZ,
  dormant_since TIMESTAMPTZ,
  is_dormant BOOLEAN DEFAULT false,
  hold_info JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  created_by VARCHAR(255),
  updated_by VARCHAR(255),
  version INTEGER DEFAULT 0,
  UNIQUE (wallet_id, currency, type),
  INDEX idx_wallet_id (wallet_id),
  INDEX idx_account_code (account_code),
  INDEX idx_account_number (account_number),
  INDEX idx_currency (currency),
  INDEX idx_status_created (status, created_at)
);
```

#### 4. ACCOUNT_BALANCES Table

```sql
CREATE TABLE account_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL UNIQUE REFERENCES accounts(id) ON DELETE RESTRICT,
  currency ENUM ('USD', 'EUR', 'GBP', 'NGN', ...) NOT NULL,
  available_balance DECIMAL(18,8) NOT NULL DEFAULT 0,
  pending_balance DECIMAL(18,8) NOT NULL DEFAULT 0,
  total_balance DECIMAL(18,8) NOT NULL GENERATED ALWAYS AS (available_balance + pending_balance),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INTEGER DEFAULT 0,
  CHECK (available_balance >= 0),
  CHECK (pending_balance >= 0),
  INDEX idx_account_id (account_id),
  INDEX idx_currency (currency)
);
```

#### 5. TRANSACTIONS Table

```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference VARCHAR(50) NOT NULL UNIQUE,
  wallet_id UUID NOT NULL REFERENCES wallets(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES users(id),
  type ENUM ('DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'FX_SWAP') NOT NULL,
  status ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING',
  from_currency ENUM ('USD', 'EUR', 'GBP', 'NGN', ...) NOT NULL,
  to_currency ENUM ('USD', 'EUR', 'GBP', 'NGN', ...) NOT NULL,
  from_amount DECIMAL(18,8) NOT NULL,
  to_amount DECIMAL(18,8) NOT NULL,
  rate DECIMAL(18,8) NOT NULL,
  fee DECIMAL(18,8) NOT NULL DEFAULT 0,
  idempotency_key VARCHAR(255) NOT NULL,
  metadata JSONB,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  created_by VARCHAR(255),
  updated_by VARCHAR(255),
  version INTEGER DEFAULT 0,
  UNIQUE (idempotency_key, user_id),
  INDEX idx_user_id (user_id),
  INDEX idx_wallet_id (wallet_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_reference (reference),
  CHECK (from_amount > 0),
  CHECK (to_amount > 0),
  CHECK (fee >= 0),
  CHECK (rate > 0)
);
```

#### 6. LEDGER_ENTRIES Table (Source of Truth)

```sql
CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE RESTRICT,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  currency ENUM ('USD', 'EUR', 'GBP', 'NGN', ...) NOT NULL,
  amount DECIMAL(18,8) NOT NULL,
  direction ENUM ('DEBIT', 'CREDIT') NOT NULL,
  entry_type ENUM ('TRANSFER', 'FEE', 'ADJUSTMENT', 'REVERSAL') DEFAULT 'TRANSFER',
  entry_status ENUM ('PENDING', 'POSTED', 'REVERSED') DEFAULT 'PENDING',
  entry_sequence BIGINT NOT NULL UNIQUE,
  entry_hash VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INTEGER DEFAULT 0,
  INDEX idx_transaction_id (transaction_id),
  INDEX idx_account_id (account_id),
  INDEX idx_currency (currency),
  INDEX idx_created_at (created_at),
  INDEX idx_account_created (account_id, created_at),
  INDEX idx_entry_sequence (entry_sequence),
  CHECK (amount > 0)
);
```

#### 7. SETTLEMENTS Table

```sql
CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE RESTRICT,
  provider ENUM ('PAYSTACK', 'FLUTTERWAVE', 'NIBSS') NOT NULL,
  external_ref VARCHAR(255) NOT NULL,
  amount DECIMAL(18,8) NOT NULL,
  currency ENUM ('USD', 'EUR', 'GBP', 'NGN', ...) NOT NULL,
  status ENUM ('INITIATED', 'PROCESSING', 'COMPLETED', 'FAILED') DEFAULT 'INITIATED',
  raw_response JSONB,
  webhook_data JSONB,
  reconciliation_status ENUM ('PENDING', 'MATCHED', 'UNMATCHED') DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INTEGER DEFAULT 0,
  UNIQUE (transaction_id, provider),
  INDEX idx_transaction_id (transaction_id),
  INDEX idx_provider (provider),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);
```

#### 8. ROLES Table

```sql
CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  display_name VARCHAR(100),
  description TEXT,
  permissions JSONB DEFAULT '[]',
  scope VARCHAR(20) DEFAULT 'USER',
  role_level INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_system_role BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INTEGER DEFAULT 0,
  INDEX idx_name (name),
  INDEX idx_scope (scope),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
);
```

#### 9. COMPLIANCE_PROFILES Table

```sql
CREATE TABLE compliance_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  tier ENUM ('TIER_1', 'TIER_2', 'TIER_3') DEFAULT 'TIER_1',
  risk_level ENUM ('LOW', 'MEDIUM', 'HIGH'),
  bvn VARCHAR(20),
  nin VARCHAR(20),
  passport_number VARCHAR(50),
  date_of_birth DATE,
  nationality VARCHAR(100),
  country_of_residence VARCHAR(100),
  address VARCHAR(500),
  aml_status VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  version INTEGER DEFAULT 0,
  INDEX idx_user_id (user_id),
  INDEX idx_tier (tier),
  INDEX idx_risk_level (risk_level),
  INDEX idx_aml_status (aml_status)
);
```

#### 10. FX_RATES Table

```sql
CREATE TABLE fx_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_currency VARCHAR(3) NOT NULL,
  to_currency VARCHAR(3) NOT NULL,
  rate DECIMAL(18,8) NOT NULL,
  source VARCHAR(50),
  timestamp TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  UNIQUE (from_currency, to_currency),
  INDEX idx_from_currency (from_currency),
  INDEX idx_to_currency (to_currency),
  INDEX idx_created_at (created_at),
  CHECK (rate > 0)
);
```

---

## System Data Flows

### Flow 1: User Registration and Wallet Creation

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER REGISTRATION FLOW                       │
└─────────────────────────────────────────────────────────────────┘

START: User submits registration form
   │
   ▼
┌───────────────────────────────────────────────────────────────┐
│ CONTROLLER: UsersController.register()                        │
│ └─ Validate input (email format, password strength, etc.)    │
│ └─ Extract @Body() CreateUserDto                            │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ SERVICE: UsersService.register()                             │
│ └─ Check if email already exists (findByEmail query)        │
│ └─ Hash password using bcrypt                              │
│ └─ Create UserEntity with default role                     │
│ └─ Create ComplianceProfile (TIER_1)                       │
│ └─ Emit event: 'user.created'                             │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ DOMAIN: UserDomain.validateRegistration()                   │
│ └─ Apply business rules (age check, country restrictions)  │
│ └─ Calculate compliance tier                               │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ REPOSITORY: UserRepository.save()                            │
│ └─ Insert into users table                                 │
│ └─ Trigger: Create default wallet                         │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ REPOSITORY: WalletRepository.save()                          │
│ └─ Insert into wallets table                              │
│ └─ Set status = ACTIVE, riskLevel = LOW                  │
│ └─ Trigger: Create default accounts (USD, EUR, NGN)      │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ REPOSITORY: AccountRepository.save() [Multiple]             │
│ └─ Create default WALLET accounts for each currency      │
│ └─ Set accountCode, accountNumber, currency              │
│ └─ Trigger: Create AccountBalance entries                │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ REPOSITORY: AccountBalanceRepository.save() [Multiple]      │
│ └─ Create balance entries for each account               │
│ └─ Initialize with 0 balance                             │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ DATABASE TRANSACTION COMMITTED                              │
│ └─ All changes persisted atomically                       │
│ └─ Notification service triggered                        │
└──────────────────────┬────────────────────────────────────────┘
                       │
                       ▼
┌───────────────────────────────────────────────────────────────┐
│ RESPONSE: 201 Created                                       │
│ └─ Return UserResponse with userId and wallet details    │
│ └─ Email verification link sent                         │
└────────────────────────────────────────────────────────────────┘

✓ USER REGISTRATION COMPLETE
```

### Flow 2: Currency Exchange Transaction (FX Swap)

```
┌─────────────────────────────────────────────────────────────────┐
│            CURRENCY EXCHANGE TRANSACTION FLOW                  │
└─────────────────────────────────────────────────────────────────┘

START: User initiates FX swap (e.g., USD → NGN)
   │
   ▼
┌────────────────────────────────────────────────────────────┐
│ CONTROLLER: TransactionsController.createTransaction()     │
│ └─ Validate request (amount, currencies, idempotencyKey) │
│ └─ Check @CurrentUser decorator                         │
│ └─ Enforce rate limiting                               │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────┐
│ SERVICE: TransactionsService.executeTransaction()          │
│ └─ Validate balance availability                        │
│ └─ Check for idempotent duplicate                      │
│ └─ Lock source account (pessimistic lock)              │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────┐
│ SERVICE: FXService.getRates()                             │
│ └─ Fetch current USD/NGN rate                          │
│ └─ Cache validation (expires_at check)                 │
│ └─ Calculate: toAmount = fromAmount * rate            │
│ └─ Calculate: fee = fromAmount * feePercentage        │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────┐
│ DOMAIN: TransactionDomain.validateTransaction()           │
│ └─ Business rule checks:                              │
│   ├─ Sufficient balance in source account            │
│   ├─ Account not dormant                             │
│   ├─ Wallet status = ACTIVE                          │
│   ├─ User status = ACTIVE                            │
│   ├─ Amount within transaction limits               │
│   ├─ Compliance tier limits                         │
│   └─ Risk score calculation                         │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────┐
│ BEGIN DATABASE TRANSACTION (ACID)                         │
│                                                           │
│ ┌─ STEP 1: Create Transaction Record                    │
│ │  REPOSITORY: TransactionRepository.save()            │
│ │  └─ INSERT into transactions table                 │
│ │  └─ Set status = 'PROCESSING'                     │
│ │  └─ Reference = TX-{YYYYMMDD}-{sequence}         │
│ │                                                    │
│ ├─ STEP 2: Create Ledger Entries (Double-Entry)      │
│ │  REPOSITORY: LedgerRepository.save() [2 entries]  │
│ │                                                    │
│ │  Entry 1 (DEBIT - Source Account):               │
│ │  ├─ Account: user's USD account                 │
│ │  ├─ Amount: 1000 USD                           │
│ │  ├─ Direction: DEBIT                           │
│ │  ├─ entrySequence: auto-increment               │
│ │  └─ Status: PENDING                            │
│ │                                                  │
│ │  Entry 2 (CREDIT - Destination Account):        │
│ │  ├─ Account: user's NGN account                │
│ │  ├─ Amount: 1632500 NGN (at rate 1632.5)      │
│ │  ├─ Direction: CREDIT                         │
│ │  ├─ entrySequence: auto-increment              │
│ │  └─ Status: PENDING                           │
│ │                                                │
│ │  Entry 3 (FEE - Platform Account):             │
│ │  ├─ Account: platform operating account       │
│ │  ├─ Amount: 10 USD (fee)                      │
│ │  ├─ Direction: CREDIT                        │
│ │  ├─ entryType: FEE                          │
│ │  └─ Status: PENDING                         │
│ │                                              │
│ ├─ STEP 3: Update Account Balances               │
│ │  REPOSITORY: AccountBalanceRepository.update() │
│ │                                               │
│ │  Source Account (USD):                       │
│ │  └─ available_balance -= (1000 + 10)        │
│ │  └─ pending_balance += 0                     │
│ │                                              │
│ │  Destination Account (NGN):                 │
│ │  └─ available_balance += 0                  │
│ │  └─ pending_balance += 1632500              │
│ │                                             │
│ └─ STEP 4: Record Settlement Initiation         │
│    REPOSITORY: SettlementRepository.save()     │
│    └─ INSERT into settlements              │
│    └─ provider = 'INTERNAL'               │
│    └─ status = 'INITIATED'               │
│                                            │
│ COMMIT TRANSACTION                         │
└──────────────────────┬──────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────┐
│ SERVICE: TransactionService.postProcess()                 │
│ └─ Emit event: 'transaction.created'                     │
│ └─ Trigger settlement processing (async)                │
│ └─ Update compliance risk score                        │
│ └─ Send confirmation to user (email/SMS)              │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────┐
│ ASYNC: Settlement Processing Worker                       │
│ └─ SettlementService.processSettlement()               │
│ └─ Call external provider API (if needed)             │
│ └─ Update settlement status                          │
│ └─ Post CREDIT entry to destination account         │
│ └─ Update transaction status to 'COMPLETED'        │
│ └─ Send receipt                                    │
└──────────────────────┬─────────────────────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────────────────────┐
│ RESPONSE: 201 Created                                    │
│ └─ Return TransactionResponse with:                    │
│   ├─ transactionId                                    │
│   ├─ reference                                       │
│   ├─ status (PROCESSING)                           │
│   ├─ fromAmount / toAmount                         │
│   ├─ rate                                          │
│   └─ fee                                           │
└────────────────────────────────────────────────────────────┘

✓ TRANSACTION INITIATED
```

### Flow 3: Ledger Entry Posting (Source of Truth)

```
┌─────────────────────────────────────────────────────────────────┐
│              LEDGER POSTING & RECONCILIATION FLOW               │
└─────────────────────────────────────────────────────────────────┘

LEDGER_ENTRIES Table: SOURCE OF TRUTH

Every transaction creates 2+ double-entry ledger entries:

Example Transaction: User transfers 1000 USD to NGN account

┌──────────────────────────────┐
│ LEDGER ENTRY #1 (DEBIT)      │
├──────────────────────────────┤
│ accountId: USD account       │
│ amount: 1000                 │
│ direction: DEBIT             │
│ entrySequence: 10001         │
│ status: PENDING → POSTED     │
│ entryHash: [SHA256]          │
└──────────────────────────────┘
        │
        │ ACCOUNT IMPACT
        │ USD balance -= 1000
        ▼
    ┌─────────────────────────────┐
    │ ACCOUNT_BALANCE (USD)       │
    ├─────────────────────────────┤
    │ available: 5000 → 4000      │
    │ pending: 0                  │
    │ total: 4000                 │
    └─────────────────────────────┘

┌──────────────────────────────┐
│ LEDGER ENTRY #2 (CREDIT)     │
├──────────────────────────────┤
│ accountId: NGN account       │
│ amount: 1632500              │
│ direction: CREDIT            │
│ entrySequence: 10002         │
│ status: PENDING → POSTED     │
│ entryHash: [SHA256]          │
└──────────────────────────────┘
        │
        │ ACCOUNT IMPACT
        │ NGN balance += 1632500
        ▼
    ┌─────────────────────────────┐
    │ ACCOUNT_BALANCE (NGN)       │
    ├─────────────────────────────┤
    │ available: 0                │
    │ pending: 1632500 → 0        │
    │ total: 1632500              │
    └─────────────────────────────┘

┌──────────────────────────────┐
│ LEDGER ENTRY #3 (FEE)        │
├──────────────────────────────┤
│ accountId: Platform account  │
│ amount: 10                   │
│ direction: CREDIT            │
│ entryType: FEE               │
│ entrySequence: 10003         │
│ status: PENDING → POSTED     │
│ entryHash: [SHA256]          │
└──────────────────────────────┘

POSTING PROCESS:
   │
   ▼
┌─────────────────────────────────────────┐
│ Validate Ledger Integrity               │
├─────────────────────────────────────────┤
│ ✓ All entries for transaction posted?  │
│ ✓ Debit total = Credit total?          │
│ ✓ No duplicate sequences?              │
│ ✓ All entries in correct order?        │
│ ✓ Hashes match (tampering check)?      │
└──────────────────────┬──────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────┐
│ Post All Entries (Status: POSTED)       │
└──────────────────────┬──────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────┐
│ Update Transaction Status: COMPLETED    │
└──────────────────────┬──────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────┐
│ Daily Ledger Balance Verification       │
├─────────────────────────────────────────┤
│ Sum all DEBITs = Sum all CREDITs?       │
│ No unposted entries remaining?          │
│ Balance reconciliation reports          │
└─────────────────────────────────────────┘
```

---

## Core Module Workflows

### Module: ACCOUNTS

```
ACCOUNTS MODULE FLOW
│
├─ Controller: AccountsController
│  ├─ GET /accounts → List all user accounts
│  ├─ GET /accounts/:id → Get account details
│  ├─ POST /accounts → Create new account
│  ├─ PUT /accounts/:id → Update account
│  └─ DELETE /accounts/:id → Soft delete account
│
├─ Service: AccountsService
│  ├─ createAccount()
│  │  ├─ Validate currency
│  │  ├─ Generate accountCode
│  │  ├─ Create AccountEntity
│  │  └─ Initialize AccountBalance
│  │
│  ├─ getBalance()
│  │  ├─ Fetch from account_balances
│  │  ├─ Return available + pending
│  │  └─ Cache for 60s
│  │
│  ├─ holdFunds()
│  │  ├─ Move from available to pending
│  │  ├─ Create HOLD ledger entry
│  │  └─ Update holdInfo JSONB
│  │
│  └─ releaseFunds()
│     ├─ Move from pending back to available
│     └─ Clear holdInfo
│
├─ Domain: AccountDomain
│  ├─ validateAccountCreation()
│  ├─ calculateDormancy()
│  └─ enforceComplianceLimits()
│
├─ Repository: AccountRepository
│  ├─ findByWalletAndCurrency()
│  ├─ findByAccountCode()
│  ├─ findActiveAccounts()
│  ├─ save()
│  └─ update()
│
└─ Entity: AccountEntity
   ├─ id: UUID
   ├─ walletId: UUID (FK)
   ├─ accountCode: string
   ├─ currency: Currency enum
   ├─ type: AccountType enum
   ├─ status: AccountStatus enum
   └─ ... (see schema)
```

### Module: TRANSACTIONS

```
TRANSACTIONS MODULE FLOW
│
├─ Controller: TransactionsController
│  ├─ POST /transactions → Create transaction
│  ├─ GET /transactions → List transactions
│  ├─ GET /transactions/:id → Get transaction details
│  ├─ POST /transactions/:id/cancel → Cancel transaction
│  └─ POST /transactions/:id/retry → Retry failed transaction
│
├─ Service: TransactionsService
│  ├─ executeTransaction()
│  │  ├─ Validate inputs
│  │  ├─ Check idempotency
│  │  ├─ Lock source account
│  │  ├─ Create transaction record
│  │  ├─ Create ledger entries (double-entry)
│  │  ├─ Update account balances
│  │  ├─ Initiate settlement
│  │  └─ Emit event
│  │
│  ├─ retryTransaction()
│  │  ├─ Check transaction status
│  │  ├─ Re-execute if FAILED
│  │  └─ Use same idempotencyKey
│  │
│  └─ getTransactionHistory()
│     ├─ Paginate results
│     ├─ Apply filters (status, date range)
│     └─ Return with ledger details
│
├─ Domain: TransactionDomain
│  ├─ validateTransaction()
│  ├─ calculateFee()
│  ├─ enforceRateLimits()
│  └─ updateComplianceScore()
│
├─ Repository: TransactionRepository
│  ├─ findById()
│  ├─ findByReference()
│  ├─ findByIdempotencyKey()
│  ├─ findByWallet()
│  ├─ save()
│  └─ update()
│
└─ Entity: TransactionEntity
   ├─ id: UUID
   ├─ reference: string (UNIQUE)
   ├─ walletId: UUID (FK)
   ├─ type: TransactionType enum
   ├─ status: TransactionStatus enum
   ├─ fromCurrency / toCurrency
   ├─ fromAmount / toAmount
   ├─ rate: Decimal
   ├─ fee: Decimal
   ├─ idempotencyKey: string (UNIQUE with userId)
   ├─ metadata: JSONB
   └─ completedAt: Date (nullable)
```

### Module: LEDGER (Source of Truth)

```
LEDGER MODULE FLOW
│
├─ Controller: LedgerController
│  ├─ GET /ledger → View ledger entries
│  ├─ GET /ledger/accounts/:id → Account statement
│  ├─ GET /ledger/transactions/:id → Transaction posting details
│  └─ POST /ledger/reconcile → Manual reconciliation
│
├─ Service: LedgerService
│  ├─ postEntry()
│  │  ├─ Validate entry data
│  │  ├─ Check double-entry integrity
│  │  ├─ Generate entryHash (SHA-256)
│  │  ├─ Increment entrySequence
│  │  ├─ Persist to database
│  │  └─ Update account balances
│  │
│  ├─ verifyIntegrity()
│  │  ├─ Check all debit/credit totals match
│  │  ├─ Validate sequence gaps
│  │  ├─ Verify hashes for tampering
│  │  ├─ Cross-check transaction counts
│  │  └─ Generate reconciliation report
│  │
│  ├─ generateStatement()
│  │  ├─ Sum entries by account
│  │  ├─ Calculate opening/closing balances
│  │  ├─ Group by currency
│  │  └─ Return formatted statement
│  │
│  └─ reverseEntry()
│     ├─ Create REVERSAL entry
│     ├─ Maintain audit trail
│     └─ Recalculate balances
│
├─ Domain: LedgerDomain
│  ├─ validateDoubleEntry()
│  │  └─ Total debits == Total credits
│  │
│  ├─ generateEntryHash()
│  │  └─ SHA256(accountId + amount + direction + timestamp)
│  │
│  └─ calculateBalance()
│     └─ Sum(DEBIT - CREDIT) by currency
│
├─ Repository: LedgerRepository
│  ├─ saveEntry() [Batch]
│  ├─ findByTransactionId()
│  ├─ findByAccountId()
│  ├─ findByEntrySequence()
│  ├─ findPostedEntries()
│  └─ calculateAccountBalance()
│
└─ Entity: LedgerEntryEntity
   ├─ id: UUID
   ├─ transactionId: UUID (FK)
   ├─ accountId: UUID (FK)
   ├─ currency: Currency enum
   ├─ amount: Decimal (POSITIVE)
   ├─ direction: LedgerDirection enum (DEBIT/CREDIT)
   ├─ entryType: EntryType enum
   ├─ entryStatus: EntryStatus enum
   ├─ entrySequence: BIGINT (UNIQUE, auto-increment)
   ├─ entryHash: string (SHA-256)
   └─ ... (see schema)
```

### Module: SETTLEMENTS

```
SETTLEMENTS MODULE FLOW
│
├─ Controller: SettlementsController
│  ├─ GET /settlements → List settlements
│  ├─ GET /settlements/:id → Get settlement details
│  ├─ POST /settlements/webhook → Handle provider callbacks
│  └─ POST /settlements/:id/reconcile → Manual reconciliation
│
├─ Service: SettlementsService
│  ├─ initiateSettlement()
│  │  ├─ Create settlement record (INITIATED)
│  │  ├─ Call external provider API
│  │  ├─ Store rawResponse (JSONB)
│  │  ├─ Set status based on response
│  │  └─ Create ledger entries
│  │
│  ├─ handleWebhook()
│  │  ├─ Validate webhook signature
│  │  ├─ Update settlement status
│  │  ├─ Store webhookData (JSONB)
│  │  ├─ Post final ledger entries
│  │  └─ Update transaction status
│  │
│  ├─ reconcileSettlement()
│  │  ├─ Compare local vs provider state
│  │  ├─ Detect discrepancies
│  │  ├─ Create adjustment entries
│  │  └─ Alert compliance team if needed
│  │
│  └─ retrySettlement()
│     ├─ Check retry conditions
│     └─ Re-call provider API
│
├─ Domain: SettlementDomain
│  ├─ validateProvider()
│  ├─ mapToProviderSchema()
│  └─ parseProviderResponse()
│
├─ Repository: SettlementRepository
│  ├─ findById()
│  ├─ findByTransactionId()
│  ├─ findByExternalRef()
│  ├─ findByProvider()
│  ├─ save()
│  ├─ update()
│  └─ findPendingSettlements()
│
└─ Entity: SettlementEntity
   ├─ id: UUID
   ├─ transactionId: UUID (FK)
   ├─ provider: SettlementProvider enum
   ├─ externalRef: string
   ├─ amount: Decimal
   ├─ currency: Currency enum
   ├─ status: SettlementStatus enum
   ├─ rawResponse: JSONB
   ├─ webhookData: JSONB
   ├─ reconciliationStatus: enum
   └─ ... (see schema)
```

---

## Data Integrity & Compliance

### Financial Data Integrity Mechanisms

#### 1. Double-Entry Accounting (Ledger Source of Truth)

Every financial transaction creates **minimum 2 ledger entries**:

```
Transaction: User deposits 1000 USD

DEBIT ENTRY (Source):
├─ Account: User USD wallet account
├─ Direction: DEBIT
├─ Amount: 1000 (positive, stored as debit)
└─ Balance Impact: -1000 USD

CREDIT ENTRY (Destination):
├─ Account: User USD settlement account
├─ Direction: CREDIT
├─ Amount: 1000 (positive, stored as credit)
└─ Balance Impact: +1000 USD

Constraint: Sum(DEBITS) = Sum(CREDITS) [Always True]
```

#### 2. Database Constraints

```sql
-- CHECK Constraints
CHECK (amount > 0)                    -- No negative amounts
CHECK (fee >= 0)                      -- No negative fees
CHECK (available_balance >= 0)        -- No negative balances
CHECK (pending_balance >= 0)          -- No pending < 0
CHECK (rate > 0)                      -- No zero rates

-- UNIQUE Constraints
UNIQUE (email)                        -- One email per user
UNIQUE (account_code)                 -- Unique account codes
UNIQUE (reference)                    -- Unique transaction refs
UNIQUE (idempotency_key, user_id)    -- Idempotent transactions
UNIQUE (wallet_id, currency, type)   -- One account per wallet/currency/type
UNIQUE (transaction_id, provider)    -- One settlement per transaction/provider
UNIQUE (entry_sequence)               -- Ledger sequence integrity

-- FOREIGN KEY Constraints
FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE
FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE RESTRICT
FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE RESTRICT
-- RESTRICT prevents deletion of referenced records
```

#### 3. Optimistic Locking

Each entity has a `version` column (integer):

```typescript
// Before update
const account = await accountRepo.findById(id);
const initialVersion = account.version; // e.g., version = 5

// User A tries to update
account.balance -= 100;
account.version += 1; // v5 → v6
await accountRepo.update(id, account, { expectedVersion: 5 });

// User B tries to update (conflict detection)
if (account.version !== expectedVersion) {
  throw new ConflictException('Data was modified by another user');
}
```

#### 4. Idempotency Key

Prevents duplicate transactions on retry:

```typescript
// Transaction record
{
  id: "uuid-123",
  reference: "TX-20260211-00001",
  idempotencyKey: "user-deposit-request-123",  // UNIQUE with userId
  userId: "user-456",
  status: "COMPLETED",
  ...
}

// Retry with same idempotencyKey
if (existingTx with idempotencyKey found) {
  return existingTx; // Don't create duplicate
}
```

#### 5. Soft Deletes (Compliance Requirement)

No data is permanently deleted:

```sql
-- User deletion
UPDATE users SET deleted_at = NOW()
WHERE id = 'user-123';
-- Record preserved for audit, hidden from queries

-- Query excludes soft-deleted records
SELECT * FROM users
WHERE deleted_at IS NULL;
```

#### 6. Audit Trail

All entities track:

```
- createdAt: Record creation timestamp
- updatedAt: Last modification timestamp
- deleted_at: Soft delete timestamp
- createdBy: Which user/system created
- updatedBy: Which user/system modified
- version: Optimistic lock counter
```

#### 7. Transaction Atomicity (ACID)

```typescript
// Database transaction ensures all-or-nothing
await queryRunner.startTransaction();

try {
  // Step 1: Create transaction record
  await queryRunner.manager.save(transaction);

  // Step 2: Create ledger entries (both DEBIT and CREDIT)
  await queryRunner.manager.save(debitEntry);
  await queryRunner.manager.save(creditEntry);

  // Step 3: Update balances atomically
  await queryRunner.manager.update(
    Account,
    { id: account1 },
    { balance: account1.balance - 100 },
  );
  await queryRunner.manager.update(
    Account,
    { id: account2 },
    { balance: account2.balance + 100 },
  );

  // All succeed or all fail - no partial updates
  await queryRunner.commitTransaction();
} catch (error) {
  await queryRunner.rollbackTransaction();
  throw error;
}
```

### Compliance Features

#### 1. KYC/AML Integration

```
COMPLIANCE_PROFILES (Attached to Users)
├─ BVN (Bank Verification Number)
├─ NIN (National ID)
├─ Passport Number
├─ Date of Birth
├─ Nationality
├─ Country of Residence
├─ Address
├─ AML Status (CLEAR, PENDING, FLAGGED)
├─ Risk Level (LOW, MEDIUM, HIGH)
└─ Compliance Tier (TIER_1, TIER_2, TIER_3)
```

#### 2. Compliance Tier Limits

```
TIER_1 (Basic - Default):
├─ Daily Transfer Limit: $5,000
├─ Monthly Transfer Limit: $50,000
├─ Maximum Transaction Size: $5,000
└─ Account Restrictions: None

TIER_2 (Verified):
├─ Daily Transfer Limit: $50,000
├─ Monthly Transfer Limit: $500,000
├─ Maximum Transaction Size: $100,000
└─ Account Restrictions: None

TIER_3 (Premium):
├─ Daily Transfer Limit: Unlimited
├─ Monthly Transfer Limit: Unlimited
├─ Maximum Transaction Size: Unlimited
└─ Account Restrictions: None
```

#### 3. Risk Scoring

```
Risk Score Calculation:
├─ Base Score: 0
├─ +10 if transaction > avg amount
├─ +15 if new destination country
├─ +20 if high-risk jurisdiction
├─ +25 if AML flag detected
├─ +30 if multiple failed attempts
├─ ...
└─ Final Score: Determines approval/review

Actions:
├─ Score < 30: Auto-approved
├─ Score 30-70: Requires manual review
└─ Score > 70: Auto-rejected, compliance alert
```

#### 4. Settlement Provider Integration

```
Supported Providers:
├─ Paystack (Nigeria focus)
├─ Flutterwave (Multi-country)
└─ NIBSS (Direct bank transfers)

Reconciliation Process:
├─ Daily settlement report from provider
├─ Cross-check against local database
├─ Detect and flag discrepancies
├─ Create adjustment entries (if needed)
└─ Alert team for manual review
```

---

## Summary

This technical architecture provides:

✅ **Clean Separation of Concerns** - Each layer has single responsibility  
✅ **Data Integrity** - Double-entry ledger, ACID transactions, constraints  
✅ **Compliance Ready** - KYC/AML, audit trails, soft deletes  
✅ **High Performance** - Optimized indexes, query building, caching  
✅ **Maintainability** - Modular structure, type-safe, well-documented  
✅ **Scalability** - Transactional support, async processing, bulk operations  
✅ **Security** - Rate limiting, role-based access, input validation

---

**Document Quality Level:** Enterprise Production  
**Last Review:** February 11, 2026  
**Next Review:** Quarterly

For questions or updates, contact the Backend Engineering Team.
