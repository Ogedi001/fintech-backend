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
  CreateComplianceProfileDto,
  UpdateComplianceDto,
  UpdateLimitsDto,
} from '../dto/compliance.dto';
import { ComplianceTier } from 'src/common/enums/compliance-tier.enum';
import { RiskLevel } from 'src/common/enums/risk-level.enum';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from 'src/common/enums/user-role.enum';
import { RiskApplicationService } from 'src/modules/risk/application/risk.application.service';

@Controller('compliance')
@UseGuards(JwtAuthGuard)
export class ComplianceController {
  constructor(
    private readonly riskApplicationService: RiskApplicationService,
  ) {}

  @Post('profiles')
  async createProfile(@Body() dto: CreateComplianceProfileDto) {
    return this.riskApplicationService.createProfile(dto);
  }

  @Get('profiles/me')
  async getMyProfile(@Request() req: any) {
    return this.riskApplicationService.getProfileByUserId(req.user.id);
  }

  @Get('profiles/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfile(@Param('userId') userId: string) {
    return this.riskApplicationService.getProfileByUserId(userId);
  }

  @Put('profiles/me')
  async updateMyProfile(@Request() req: any, @Body() dto: UpdateComplianceDto) {
    return this.riskApplicationService.updateProfile(req.user.id, dto);
  }

  @Put('profiles/:userId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async updateProfile(
    @Param('userId') userId: string,
    @Body() dto: UpdateComplianceDto,
  ) {
    return this.riskApplicationService.updateProfile(userId, dto);
  }

  @Put('profiles/:userId/limits')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async updateLimits(
    @Param('userId') userId: string,
    @Body() dto: UpdateLimitsDto,
  ) {
    return this.riskApplicationService.updateLimits(userId, dto);
  }

  @Put('profiles/:userId/tier')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async upgradeTier(
    @Param('userId') userId: string,
    @Body('tier') tier: ComplianceTier,
  ) {
    return this.riskApplicationService.upgradeTier(userId, tier);
  }

  @Put('profiles/:userId/risk-level')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async updateRiskLevel(
    @Param('userId') userId: string,
    @Body('riskLevel') riskLevel: RiskLevel,
  ) {
    return this.riskApplicationService.updateRiskLevel(userId, riskLevel);
  }

  @Post('profiles/:userId/identity-verified')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async markIdentityVerified(@Param('userId') userId: string) {
    return this.riskApplicationService.markIdentityVerified(userId);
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
    return this.riskApplicationService.recordAmlScreening(userId, amlResult);
  }

  @Get('profiles/:userId/check-limits')
  async checkTransactionLimits(
    @Param('userId') userId: string,
    @Query('amount') amount: string,
  ) {
    return this.riskApplicationService.checkTransactionLimits(userId, amount);
  }

  @Get('high-risk')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getHighRiskProfiles() {
    return this.riskApplicationService.getHighRiskProfiles();
  }

  @Get('requiring-review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfilesRequiringReview() {
    return this.riskApplicationService.getProfilesRequiringReview();
  }

  @Get('by-tier/:tier')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfilesByTier(@Param('tier') tier: ComplianceTier) {
    return this.riskApplicationService.getProfilesByTier(tier);
  }

  @Get('by-risk-level/:riskLevel')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async getProfilesByRiskLevel(@Param('riskLevel') riskLevel: RiskLevel) {
    return this.riskApplicationService.getProfilesByRiskLevel(riskLevel);
  }

  @Post('profiles/:userId/schedule-review')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async scheduleReview(
    @Param('userId') userId: string,
    @Body() body: { reviewDate: Date; notes?: string },
  ) {
    return this.riskApplicationService.scheduleReview(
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
    return this.riskApplicationService.addRestriction(userId, reason);
  }

  @Post('profiles/:userId/unrestrict')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
  async removeRestriction(@Param('userId') userId: string) {
    return this.riskApplicationService.removeRestriction(userId);
  }
}
