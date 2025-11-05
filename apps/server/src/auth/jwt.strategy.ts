import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';
import { AccessToken, AuthUserDto } from './auth.dto';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService, configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('JWT.secret'),
      
    });
  }

  public async validate(payload: AccessToken): Promise<AuthUserDto> {
    try {
      return await this.authService.validateToken(payload);
    }
    catch (error) {
      throw new UnauthorizedException('Invalid token', { cause: error });
    }
  }
}
