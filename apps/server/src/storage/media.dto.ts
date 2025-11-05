import { ApiProperty, PickType } from "@nestjs/swagger";

export class MediaDto {
  @ApiProperty()
  public id: string;

  @ApiProperty()
  public url: string;

  @ApiProperty()
  public name: string;

  @ApiProperty()
  public contentType: string;

  @ApiProperty()
  public contentSize: number;
}

export class UploadMediaDto {
  @ApiProperty()
  public fileName: string;

  @ApiProperty()
  public contentType: string;

  @ApiProperty()
  public contentSize: number;
}

export class MediaUploadDto {
  @ApiProperty()
  public key: string;

  @ApiProperty()
  public uploadUrl: string;
}

export class CreateMediaDto {
  @ApiProperty()
  public key: string;

  @ApiProperty()
  public name: string;

  @ApiProperty()
  public contentType: string;

  @ApiProperty()
  public contentSize: number;
}

export class UpdateMediaDto extends PickType(CreateMediaDto, ['name']) {
  
}