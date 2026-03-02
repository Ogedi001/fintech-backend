// src/contexts/finance/infrastructure/persistence/fx/fx.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FxRateEntity } from './entities/fx-rate.entity';
import { FxRateRepository } from './repositories/fx-rate.repository';
import { FxRateDomain } from 'src/contexts/finance/domain/fx/fx-rate.domain';
import { RateValidator } from 'src/contexts/finance/domain/fx/rate-validator.domain';
import { FxApiModule } from 'src/infrastructure/fx-api/fx-api.module';
import { FxRateCacheService } from './services/fx-rate-cache.service';
import { FxCalculationService } from './services/fx-calculation.service';
import { FxService } from './services/fx.service';
import { FxController } from 'src/contexts/finance/presentation/http/controllers/fx.controller';
import { ProviderTokens } from 'src/common/constants/provider-tokens';

@Module({
  imports: [TypeOrmModule.forFeature([FxRateEntity]), FxApiModule],
  controllers: [FxController],
  providers: [
    FxRateRepository,
    { provide: ProviderTokens.IFxRateRepository, useClass: FxRateRepository },
    FxRateDomain,
    RateValidator,
    FxRateCacheService,
    FxCalculationService,
    FxService,
  ],
  exports: [ProviderTokens.IFxRateRepository, FxCalculationService, FxService],
})
export class FxModule {}
