import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ListDto } from '../common/list.dto';
import { OrganizationDto } from './organization.dto';

export class HouseholdMemberDto {
  @ApiProperty()
  public id: string;

  @ApiProperty()
  public name: string;

  @ApiProperty()
  public dateOfBirth: string;
}

export class CreateHouseholdMemberDto {
  @ApiProperty()
  public name: string;

  @ApiProperty()
  public dateOfBirth: string;
}

export class ApplicationDto {
  @ApiProperty()
  public id: string;

  @ApiProperty()
  public createdAt: string;

  @ApiProperty()
  public updatedAt: string;

  @ApiProperty()
  public firstName: string;

  @ApiProperty()
  public lastName: string;

  @ApiProperty()
  public phone: string;

  @ApiProperty()
  public email: string;

  @ApiProperty()
  public repairDescription: string;

  @ApiProperty({ enum: ['rent', 'own'] })
  public homeOwnership: 'rent' | 'own';

  @ApiProperty()
  public annualIncome: number;

  @ApiProperty()
  public householdCount: number;

  @ApiPropertyOptional({ type: [HouseholdMemberDto] })
  public householdMembers?: HouseholdMemberDto[];

  @ApiProperty()
  public street: string;

  @ApiPropertyOptional()
  public addressLine2?: string;

  @ApiProperty()
  public city: string;

  @ApiProperty()
  public state: string;

  @ApiProperty()
  public zip: string;

  @ApiProperty({ enum: ['submitted', 'under_review', 'matched', 'contacted', 'completed'] })
  public status: string;

  @ApiPropertyOptional({ type: [OrganizationDto] })
  public organizations?: OrganizationDto[];

  @ApiPropertyOptional()
  public submittedAt?: string;

  @ApiPropertyOptional()
  public submittedIp?: string;
}

export class ApplicationListDto extends ListDto(ApplicationDto) { }

export class CreateApplicationDto {
  @ApiProperty()
  public firstName: string;

  @ApiProperty()
  public lastName: string;

  @ApiProperty()
  public phone: string;

  @ApiProperty()
  public email: string;

  @ApiProperty()
  public repairDescription: string;

  @ApiProperty({ enum: ['rent', 'own'] })
  public homeOwnership: 'rent' | 'own';

  @ApiProperty()
  public annualIncome: number;

  @ApiProperty()
  public householdCount: number;

  @ApiPropertyOptional({ type: [CreateHouseholdMemberDto] })
  public householdMembers?: CreateHouseholdMemberDto[];

  @ApiProperty()
  public street: string;

  @ApiPropertyOptional()
  public addressLine2?: string;

  @ApiProperty()
  public city: string;

  @ApiProperty()
  public state: string;

  @ApiProperty()
  public zip: string;
}

export class UpdateApplicationDto extends PartialType(CreateApplicationDto) {
  @ApiPropertyOptional({ enum: ['submitted', 'under_review', 'matched', 'contacted', 'completed'] })
  public status?: string;
}
