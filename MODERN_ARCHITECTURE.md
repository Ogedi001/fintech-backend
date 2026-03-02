# DDD Architecture (Current Implementation)

## Top-Level Composition
- `CoreModule`: global config, security, guards, throttling.
- `PlatformModule`: shared platform infra (db, redis, health).
- `IdentityContextModule`: identity bounded context.
- `CommunicationContextModule`: notification bounded context.
- `FinanceContextModule`: finance bounded context.
- `RiskContextModule`: risk/compliance bounded context.

`AppModule` composes these modules from `src/contexts/*`.

## Context Layout Pattern
Each bounded context follows:
- `presentation/http/controllers`: transport/API layer.
- `application/use-cases`: orchestration and use-case execution.
- `application/ports`: inbound abstractions for infra.
- `domain/services`: pure business policies/invariants.
- `infrastructure/adapters`: implementations of application ports using existing modules/integrations.

## Implemented Contexts
- `src/contexts/identity`
  - Controllers: auth/users endpoints.
  - Use cases: register, login, verify, user queries.
  - Domain policy: email normalization/validation.
- `src/contexts/finance`
  - Controller: wallet endpoints.
  - Use cases: wallet reads/writes, transfer, trade, FX quote.
  - Domain policy: amount/currency validation.
- `src/contexts/risk`
  - Controller: compliance endpoints.
  - Use cases: profile lifecycle, limits, risk operations.
  - Domain policy: transaction amount validation.
- `src/contexts/communication`
  - Use case: notification dispatch abstraction.
  - Adapter: bridges to notification mail service.

## Data Layer Notes
- Wallet is a container only; balances are owned by `accounts`/`account_balances`.
- Migration added to remove legacy `wallet_balances`.
- Migration added to seed system roles and guarantee default `USER` role.
