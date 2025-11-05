import { Type } from "@nestjs/common";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

export function ListDto<ModelDto>(_ModelDto: Type<ModelDto>) {
  @ApiSchema({ name: `${_ModelDto.name.replace('Dto', '')}ListDto` })
  class CentroListDto {
    @ApiProperty({ isArray: true, type: _ModelDto })
    public results: Array<ModelDto>

    @ApiProperty()
    public total: number;
  }

  return CentroListDto;
}