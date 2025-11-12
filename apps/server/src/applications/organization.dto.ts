import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ListDto } from '../common/list.dto';

export class OrganizationDto {
  @ApiProperty()
  public id: string;

  @ApiProperty()
  public createdAt: string;

  @ApiProperty()
  public updatedAt: string;

  @ApiProperty()
  public name: string;

  @ApiProperty()
  public description: string;

  @ApiPropertyOptional()
  public logoUrl?: string;

  @ApiProperty()
  public email: string;

  @ApiProperty()
  public phone: string;

  @ApiPropertyOptional()
  public website?: string;

  @ApiProperty()
  public active: boolean;

  @ApiPropertyOptional({ type: [String] })
  public serviceTypes?: string[];

  @ApiPropertyOptional()
  public maxIncome?: number;

  @ApiPropertyOptional()
  public serviceArea?: string;
}

export class OrganizationListDto extends ListDto(OrganizationDto) { }

export class CreateOrganizationDto {
  @ApiProperty()
  public name: string;

  @ApiProperty()
  public description: string;

  @ApiPropertyOptional()
  public logoUrl?: string;

  @ApiProperty()
  public email: string;

  @ApiProperty()
  public phone: string;

  @ApiPropertyOptional()
  public website?: string;

  @ApiPropertyOptional()
  public active?: boolean;

  @ApiPropertyOptional({ type: [String] })
  public serviceTypes?: string[];

  @ApiPropertyOptional()
  public maxIncome?: number;

  @ApiPropertyOptional()
  public serviceArea?: string;
}

export class UpdateOrganizationDto extends PartialType(CreateOrganizationDto) { }
