import { ApiProperty, PartialType } from "@nestjs/swagger";
import { ListDto } from "../common";

export class RoleIdDto {
  @ApiProperty()
  public id: string;

  @ApiProperty()
  public name: string;
}

export class RoleDto {
  @ApiProperty()
  public id: string;

  @ApiProperty()
  public createdAt: string;

  @ApiProperty()
  public updatedAt: string;

  @ApiProperty()
  public name: string;

  @ApiProperty({ isArray: true, type: String })
  public permissions: Array<string>;
}

export class RoleListDto extends ListDto(RoleDto) { }

export class CreateRoleDto {
  @ApiProperty()
  public name: string;

  @ApiProperty({ isArray: true, type: String })
  public permissions: Array<string>;
}

export class UpdateRoleDto extends PartialType(CreateRoleDto) { }