export class CreateComplianceProfileDto {
  userId: string;
  bvn?: string;
  nin?: string;
  nationality?: string;
  countryOfResidence?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  sourceOfFunds?: string;
  annualIncome?: string;
}

export class UpdateComplianceDto {
  bvn?: string;
  nin?: string;
  passportNumber?: string;
  dateOfBirth?: Date;
  nationality?: string;
  countryOfResidence?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  sourceOfFunds?: string;
  employmentStatus?: string;
  employerName?: string;
  employerAddress?: string;
  annualIncome?: string;
  netWorth?: string;
  taxId?: string;
  taxCountry?: string;
}

export class UpdateLimitsDto {
  dailyLimit?: string;
  monthlyLimit?: string;
  singleTransactionLimit?: string;
}
