import { Module } from '@nestjs/common';
import { NotificationsModule } from 'src/contexts/communication/infrastructure/notifications/notifications.module';
import { COMMUNICATION_TOKENS } from './application/ports/tokens';
import { NotificationAdapter } from './infrastructure/adapters/notification.adapter';
import { NotificationDispatchUseCase } from './application/use-cases/notification-dispatch.use-case';

@Module({
  imports: [NotificationsModule],
  providers: [
    NotificationDispatchUseCase,
    {
      provide: COMMUNICATION_TOKENS.NOTIFICATION_PORT,
      useClass: NotificationAdapter,
    },
  ],
  exports: [NotificationDispatchUseCase],
})
export class CommunicationContextModule {}
