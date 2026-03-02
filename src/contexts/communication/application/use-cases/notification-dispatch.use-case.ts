import { Inject, Injectable } from '@nestjs/common';
import { COMMUNICATION_TOKENS } from '../ports/tokens';
import type { NotificationPort } from '../ports/notification.port';

@Injectable()
export class NotificationDispatchUseCase {
  constructor(
    @Inject(COMMUNICATION_TOKENS.NOTIFICATION_PORT)
    private readonly notificationPort: NotificationPort,
  ) {}

  sendVerificationEmail(email: string, name: string, token: string) {
    return this.notificationPort.sendVerificationEmail(email, name, token);
  }

  sendWelcomeEmail(email: string, name: string) {
    return this.notificationPort.sendWelcomeEmail(email, name);
  }
}
