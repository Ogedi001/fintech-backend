import { Injectable } from '@nestjs/common';
import { NotificationPort } from '../../application/ports/notification.port';
import { MailService } from 'src/contexts/communication/infrastructure/notifications/services/mail.service';

@Injectable()
export class NotificationAdapter implements NotificationPort {
  constructor(private readonly mailService: MailService) {}

  async sendVerificationEmail(
    email: string,
    name: string,
    token: string,
  ): Promise<void> {
    await this.mailService.sendVerificationEmail(email, name, token);
  }

  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    await this.mailService.sendWelcomeEmail(email, name);
  }
}
