import { Test, TestingModule } from '@nestjs/testing';
import { Module } from '@nestjs/common';
import { HealthController } from '../src/platform/health/health.controller';
import { HealthService } from '../src/platform/health/health.service';

@Module({
  controllers: [HealthController],
  providers: [
    {
      provide: HealthService,
      useValue: {
        healthCheck: jest.fn().mockResolvedValue({
          status: 'healthy',
          health: 100,
          checks: { database: 'up', redis: 'up' },
        }),
      },
    },
  ],
})
class TestAppModule {}

describe('App (integration)', () => {
  let healthController: HealthController;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestAppModule],
    }).compile();

    healthController = moduleFixture.get(HealthController);
  });

  it('/ (GET)', () => {
    expect(healthController.root()).toEqual({
      status: 'ok',
      service: 'API Live',
    });
  });

  it('/health (GET)', async () => {
    await expect(healthController.healthCheck()).resolves.toEqual({
      status: 'healthy',
      health: 100,
      checks: { database: 'up', redis: 'up' },
    });
  });
});
