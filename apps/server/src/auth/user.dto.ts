import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ListDto } from '../common/list.dto';
import { RoleIdDto } from './role.dto';

export class UserDto {
  @ApiProperty()
  public id: string;

  @ApiProperty()
  public createdAt: string;

  @ApiProperty()
  public updatedAt: string;

  @ApiProperty()
  public username: string;

  @ApiProperty()
  public isSuperUser: boolean;

  @ApiPropertyOptional()
  public role?: RoleIdDto;

  // @ApiProperty()
  // public lastLogin: string;
}

export class UserListDto extends ListDto(UserDto) { }

export class CreateUserDto {
  @ApiProperty()
  public username: string;

  @ApiPropertyOptional()
  public password?: string;

  @ApiPropertyOptional()
  public isSuperUser?: boolean;

  @ApiPropertyOptional({ nullable: true })
  public roleId?: string | null;
}

export class UpdateUserDto extends PartialType(CreateUserDto) { }
