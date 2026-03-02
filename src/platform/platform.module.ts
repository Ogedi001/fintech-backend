import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { RedisModule } from '../infrastructure/redis/redis.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [DatabaseModule, RedisModule, HealthModule],
  exports: [DatabaseModule, RedisModule, HealthModule],
})
export class PlatformModule {}
