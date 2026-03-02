import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { ComplianceUseCase } from 'src/contexts/risk/application/use-cases/compliance.use-case';
import {
  CreateComplianceProfileDto,
  UpdateComplianceDto,
  UpdateLimitsDto,
} from 'src/contexts/risk/infrastructure/compliance/dto/compliance.dto';

@Controller('compliance')
@UseGuards(JwtAuthGuard)
export class ComplianceController {
  constructor(private readonly complianceUseCase: ComplianceUseCase) {}

  @Post('profiles')
  createProfile(@Body() dto: CreateComplianceProfileDto) {
    return this.complianceUseCase.createProfile(dto);
  }

  @Get('profiles/me')
  getMyProfile(@Request() req: any) {
    return this.complianceUseCase.getProfileByUserId(req.user.id);
  }

  @Get('profiles/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  getProfile(@Param('userId') userId: string) {
    return this.complianceUseCase.getProfileByUserId(userId);
  }

  @Put('profiles/me')
  updateMyProfile(@Request() req: any, @Body() dto: UpdateComplianceDto) {
    return this.complianceUseCase.updateProfile(req.user.id, dto);
  }

  @Put('profiles/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  updateProfile(@Param('userId') userId: string, @Body() dto: UpdateComplianceDto) {
    return this.complianceUseCase.updateProfile(userId, dto);
  }

  @Put('profiles/:userId/limits')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  updateLimits(@Param('userId') userId: string, @Body() dto: UpdateLimitsDto) {
    return this.complianceUseCase.updateLimits(userId, dto);
  }

  @Put('profiles/:userId/tier')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  upgradeTier(@Param('userId') userId: string, @Body('tier') tier: ComplianceTier) {
    return this.complianceUseCase.upgradeTier(userId, tier);
  }

  @Put('profiles/:userId/risk-level')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  updateRiskLevel(
    @Param('userId') userId: string,
    @Body('riskLevel') riskLevel: RiskLevel,
  ) {
    return this.complianceUseCase.updateRiskLevel(userId, riskLevel);
  }

  @Post('profiles/:userId/identity-verified')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  markIdentityVerified(@Param('userId') userId: string) {
    return this.complianceUseCase.markIdentityVerified(userId);
  }

  @Post('profiles/:userId/aml-screening')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  recordAmlScreening(
    @Param('userId') userId: string,
    @Body()
    amlResult: {
      status: string;
      pepStatus?: string;
      sanctionStatus?: string;
      details?: Record<string, any>;
    },
  ) {
    return this.complianceUseCase.recordAmlScreening(userId, amlResult);
  }

  @Get('profiles/:userId/check-limits')
  checkTransactionLimits(@Param('userId') userId: string, @Query('amount') amount: string) {
    return this.complianceUseCase.checkTransactionLimits(userId, amount);
  }

  @Get('high-risk')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  getHighRiskProfiles() {
    return this.complianceUseCase.getHighRiskProfiles();
  }

  @Get('requiring-review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  getProfilesRequiringReview() {
    return this.complianceUseCase.getProfilesRequiringReview();
  }

  @Get('by-tier/:tier')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  getProfilesByTier(@Param('tier') tier: ComplianceTier) {
    return this.complianceUseCase.getProfilesByTier(tier);
  }

  @Get('by-risk-level/:riskLevel')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  getProfilesByRiskLevel(@Param('riskLevel') riskLevel: RiskLevel) {
    return this.complianceUseCase.getProfilesByRiskLevel(riskLevel);
  }

  @Post('profiles/:userId/schedule-review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  scheduleReview(
    @Param('userId') userId: string,
    @Body() body: { reviewDate: Date; notes?: string },
  ) {
    return this.complianceUseCase.scheduleReview(userId, body.reviewDate, body.notes);
  }

  @Post('profiles/:userId/restrict')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  addRestriction(@Param('userId') userId: string, @Body('reason') reason: string) {
    return this.complianceUseCase.addRestriction(userId, reason);
  }

  @Post('profiles/:userId/unrestrict')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  removeRestriction(@Param('userId') userId: string) {
    return this.complianceUseCase.removeRestriction(userId);
  }
}
