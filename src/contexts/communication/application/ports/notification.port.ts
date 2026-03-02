export interface NotificationPort {
  sendVerificationEmail(email: string, name: string, token: string): Promise<void>;
  sendWelcomeEmail(email: string, name: string): Promise<void>;
}
