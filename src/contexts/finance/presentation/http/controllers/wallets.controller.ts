import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Currency } from 'src/common/enums/currency.enum';
import {
  ConvertDto,
  FundWalletDto,
  TransferDto,
  WithdrawWalletDto,
} from 'src/contexts/finance/infrastructure/persistence/wallets/dto/wallet.dto';
import { EmailVerifiedGuard } from 'src/common/guards/email-verified.guard';
import { UserEntity } from 'src/contexts/identity/infrastructure/persistence/users/entities/user.entity';
import { GetWalletUseCase } from 'src/contexts/finance/application/use-cases/get-wallet.use-case';
import { GetWalletBalanceUseCase } from 'src/contexts/finance/application/use-cases/get-wallet-balance.use-case';
import { FundWalletUseCase } from 'src/contexts/finance/application/use-cases/fund-wallet.use-case';
import { WithdrawWalletUseCase } from 'src/contexts/finance/application/use-cases/withdraw-wallet.use-case';
import { ConvertQuoteUseCase } from 'src/contexts/finance/application/use-cases/convert-quote.use-case';
import { TradeWalletUseCase } from 'src/contexts/finance/application/use-cases/trade-wallet.use-case';
import { TransferWalletUseCase } from 'src/contexts/finance/application/use-cases/transfer-wallet.use-case';

@ApiTags('Wallets')
@ApiBearerAuth('access-token')
@UseGuards(EmailVerifiedGuard)
@Controller('wallets')
export class WalletsController {
  constructor(
    private readonly getWalletUseCase: GetWalletUseCase,
    private readonly getWalletBalanceUseCase: GetWalletBalanceUseCase,
    private readonly fundWalletUseCase: FundWalletUseCase,
    private readonly withdrawWalletUseCase: WithdrawWalletUseCase,
    private readonly convertQuoteUseCase: ConvertQuoteUseCase,
    private readonly tradeWalletUseCase: TradeWalletUseCase,
    private readonly transferWalletUseCase: TransferWalletUseCase,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Get user wallet information' })
  @ApiResponse({ status: 200, description: 'Wallet retrieved successfully' })
  async getMyWallet(@CurrentUser('id') user: UserEntity) {
    const wallet = await this.getWalletUseCase.execute(user.id);
    return {
      message: 'Wallet retrieved successfully',
      data: wallet,
    };
  }

  @Get('balance/:currency')
  @ApiOperation({ summary: 'Get wallet balance for currency' })
  @ApiParam({ name: 'currency', enum: Currency })
  @ApiResponse({ status: 200, description: 'Balance retrieved successfully' })
  async getBalance(
    @CurrentUser('id') user: UserEntity,
    @Param('currency') currency: Currency,
  ) {
    const balance = await this.getWalletBalanceUseCase.execute(
      user.id,
      currency,
    );
    return {
      message: 'Balance retrieved successfully',
      data: balance,
    };
  }

  @Post('fund')
  @ApiOperation({ summary: 'Fund wallet' })
  async fund(@CurrentUser('id') user: UserEntity, @Body() dto: FundWalletDto) {
    const tx = await this.fundWalletUseCase.execute(
      user.id,
      dto.currency,
      dto.amount,
      dto.idempotencyKey,
    );
    return {
      message: 'Wallet funded successfully',
      data: tx,
    };
  }

  @Post('withdraw')
  @ApiOperation({ summary: 'Withdraw funds' })
  async withdraw(
    @CurrentUser('id') user: UserEntity,
    @Body() dto: WithdrawWalletDto,
  ) {
    const tx = await this.withdrawWalletUseCase.execute(
      user.id,
      dto.currency,
      dto.amount,
      dto.idempotencyKey,
    );
    return {
      message: 'Withdrawal successful',
      data: tx,
    };
  }

  @Get('convert')
  @ApiOperation({ summary: 'Preview FX conversion' })
  @ApiQuery({ name: 'from', enum: Currency })
  @ApiQuery({ name: 'to', enum: Currency })
  @ApiQuery({ name: 'amount', type: String })
  async convert(
    @Query('from') from: Currency,
    @Query('to') to: Currency,
    @Query('amount') amount: string,
  ) {
    const result = await this.convertQuoteUseCase.execute(from, to, amount);
    return {
      message: 'Conversion calculated successfully',
      data: result,
    };
  }

  @Post('trade')
  @ApiOperation({ summary: 'Execute FX trade' })
  async trade(@CurrentUser('id') user: UserEntity, @Body() dto: ConvertDto) {
    const tx = await this.tradeWalletUseCase.execute(
      user.id,
      dto.fromCurrency,
      dto.toCurrency,
      dto.amount,
      dto.idempotencyKey,
    );
    return {
      message: 'Trade successful',
      data: tx,
    };
  }

  @Post('transfer')
  @ApiOperation({ summary: 'Transfer funds' })
  async transfer(
    @CurrentUser('id') user: UserEntity,
    @Body() dto: TransferDto,
  ) {
    const tx = await this.transferWalletUseCase.execute(
      user.id,
      dto.toUserId,
      dto.currency,
      dto.amount,
      dto.idempotencyKey,
    );
    return {
      message: 'Transfer successful',
      data: tx,
    };
  }
}
