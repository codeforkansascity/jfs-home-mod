import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthUserDto } from './auth.dto';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super();
  }

  public async validate(username: string, password: string): Promise<AuthUserDto> {
    const id = await this.authService.authenticateWithPassword(username, password);
    if (!id) {
      throw new UnauthorizedException();
    }
    return { id, isSuperUser: false, permissions: [] };
  }
}
