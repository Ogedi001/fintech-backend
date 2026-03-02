import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { RegisterDto } from 'src/contexts/identity/infrastructure/auth/dto/register.dto';
import { LoginDto } from 'src/contexts/identity/infrastructure/auth/dto/login.dto';
import { VerifyOtpDto } from 'src/contexts/identity/infrastructure/auth/dto/verify-otp.dto';
import { RegisterUserUseCase } from 'src/contexts/identity/application/use-cases/register-user.use-case';
import { VerifyAccountUseCase } from 'src/contexts/identity/application/use-cases/verify-account.use-case';
import { ResendVerificationUseCase } from 'src/contexts/identity/application/use-cases/resend-verification.use-case';
import { LoginUseCase } from 'src/contexts/identity/application/use-cases/login.use-case';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly verifyAccountUseCase: VerifyAccountUseCase,
    private readonly resendVerificationUseCase: ResendVerificationUseCase,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  async register(@Body() dto: RegisterDto) {
    const user = await this.registerUserUseCase.execute(dto.email, dto.password);
    return {
      message: 'Registration successful. Please verify your email.',
      data: user,
    };
  }

  @Public()
  @Post('verify-account')
  @ApiOperation({ summary: 'Verify user account with OTP' })
  @ApiBody({ type: VerifyOtpDto })
  @ApiResponse({ status: 200, description: 'Account verified successfully' })
  async verifyAccount(@Body() dto: VerifyOtpDto) {
    const result = await this.verifyAccountUseCase.execute(dto.email, dto.otp);
    return {
      message: 'Account verified successfully',
      data: result,
    };
  }

  @Public()
  @Post('resend-verification')
  @ApiOperation({ summary: 'Resend verification OTP' })
  @ApiResponse({ status: 200, description: 'Verification OTP resent successfully' })
  async resendVerification(@Body() body: { email: string }) {
    const result = await this.resendVerificationUseCase.execute(body.email);
    return {
      message: result.message,
    };
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'User login' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async login(@Body() dto: LoginDto) {
    const result = await this.loginUseCase.execute(dto.email, dto.password);
    return {
      message: 'Login successful',
      data: result,
    };
  }
}
