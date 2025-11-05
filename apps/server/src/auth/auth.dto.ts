import { ApiProperty } from '@nestjs/swagger';

export class LoginWithPasswordDto {
  @ApiProperty()
  public username: string;

  @ApiProperty()
  public password: string;
}

export class LoginResponseDto {
  @ApiProperty()
  public accessToken: string;

  // @ApiProperty()
  // public refreshToken: string;
}

export interface AccessToken {
  sub: string;
  username: string;
  role: string;
  permissions: Array<string>;
}

export class AuthUserDto {
   public id: string;
   public roleId?: string;
   public sessionId?: string;
   public permissions: Array<string>;
   public isSuperUser: boolean;
}
