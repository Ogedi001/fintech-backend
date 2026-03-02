export interface AuthFacadePort {
  register(email: string, password: string): Promise<{ id: string; email: string }>;
  verifyAccount(email: string, otp: string): Promise<{ verified: boolean }>;
  resendVerification(email: string): Promise<{ message: string }>;
  login(
    email: string,
    password: string,
  ): Promise<{
    accessToken: string;
    user: { id: string; email: string; role?: string };
  }>;
}
