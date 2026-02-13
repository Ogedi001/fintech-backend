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
import {
  ComplianceService,
  CreateComplianceProfileDto,
  UpdateComplianceDto,
  UpdateLimitsDto,
} from '../services/compliance.service';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';

@Controller('compliance')
@UseGuards(JwtAuthGuard)
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Post('profiles')
  async createProfile(@Body() dto: CreateComplianceProfileDto) {
    return this.complianceService.createProfile(dto);
  }

  @Get('profiles/me')
  async getMyProfile(@Request() req: any) {
    return this.complianceService.getProfileByUserId(req.user.id);
  }

  @Get('profiles/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfile(@Param('userId') userId: string) {
    return this.complianceService.getProfileByUserId(userId);
  }

  @Put('profiles/me')
  async updateMyProfile(@Request() req: any, @Body() dto: UpdateComplianceDto) {
    return this.complianceService.updateProfile(req.user.id, dto);
  }

  @Put('profiles/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async updateProfile(
    @Param('userId') userId: string,
    @Body() dto: UpdateComplianceDto,
  ) {
    return this.complianceService.updateProfile(userId, dto);
  }

  @Put('profiles/:userId/limits')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async updateLimits(
    @Param('userId') userId: string,
    @Body() dto: UpdateLimitsDto,
  ) {
    return this.complianceService.updateLimits(userId, dto);
  }

  @Put('profiles/:userId/tier')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async upgradeTier(
    @Param('userId') userId: string,
    @Body('tier') tier: ComplianceTier,
  ) {
    return this.complianceService.upgradeTier(userId, tier);
  }

  @Put('profiles/:userId/risk-level')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async updateRiskLevel(
    @Param('userId') userId: string,
    @Body('riskLevel') riskLevel: RiskLevel,
  ) {
    return this.complianceService.updateRiskLevel(userId, riskLevel);
  }

  @Post('profiles/:userId/identity-verified')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async markIdentityVerified(@Param('userId') userId: string) {
    return this.complianceService.markIdentityVerified(userId);
  }

  @Post('profiles/:userId/aml-screening')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async recordAmlScreening(
    @Param('userId') userId: string,
    @Body()
    amlResult: {
      status: string;
      pepStatus?: string;
      sanctionStatus?: string;
      details?: Record<string, any>;
    },
  ) {
    return this.complianceService.recordAmlScreening(userId, amlResult);
  }

  @Get('profiles/:userId/check-limits')
  async checkTransactionLimits(
    @Param('userId') userId: string,
    @Query('amount') amount: string,
  ) {
    return this.complianceService.checkTransactionLimits(userId, amount);
  }

  @Get('high-risk')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getHighRiskProfiles() {
    return this.complianceService.getHighRiskProfiles();
  }

  @Get('requiring-review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfilesRequiringReview() {
    return this.complianceService.getProfilesRequiringReview();
  }

  @Get('by-tier/:tier')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfilesByTier(@Param('tier') tier: ComplianceTier) {
    return this.complianceService.getProfilesByTier(tier);
  }

  @Get('by-risk-level/:riskLevel')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfilesByRiskLevel(@Param('riskLevel') riskLevel: RiskLevel) {
    return this.complianceService.getProfilesByRiskLevel(riskLevel);
  }

  @Post('profiles/:userId/schedule-review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async scheduleReview(
    @Param('userId') userId: string,
    @Body() body: { reviewDate: Date; notes?: string },
  ) {
    return this.complianceService.scheduleReview(
      userId,
      body.reviewDate,
      body.notes,
    );
  }

  @Post('profiles/:userId/restrict')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async addRestriction(
    @Param('userId') userId: string,
    @Body('reason') reason: string,
  ) {
    return this.complianceService.addRestriction(userId, reason);
  }

  @Post('profiles/:userId/unrestrict')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async removeRestriction(@Param('userId') userId: string) {
    return this.complianceService.removeRestriction(userId);
  }
}
