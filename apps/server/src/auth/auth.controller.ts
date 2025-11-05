import { Controller, Post, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LoginResponseDto, LoginWithPasswordDto } from './auth.dto';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LocalAuthGuard } from './local-auth.guard';
import { User } from './user.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('login/password')
  @UseGuards(LocalAuthGuard)
  @ApiOperation({ summary: 'Login and create session', operationId: 'loginWithPassword' })
  @ApiBody({ type: LoginWithPasswordDto })
  @ApiResponse({ status: 201, type: LoginResponseDto })
  public async loginWithPassword(@User('id') userId: string): Promise<LoginResponseDto> {
    const accessToken = await this.authService.generateToken(userId);
    return {
      accessToken: await this.jwtService.signAsync(accessToken)
    }
  }

  // @Post('refresh')
  // @UseGuards(JwtAuthGuard)
  // @ApiBearerAuth()
  // @ApiOperation({ summary: 'Refresh JWT token with new session (rotating)' })
  // @ApiResponse({ status: 201, type: LoginResponseDto })
  // async refresh(@Request() req) {
  //   const oldSessionId = req.user.sessionId;
  //   return this.authService.refreshWithRotation(oldSessionId, req.user.userId);
  // }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout and expire session' })
  @ApiResponse({ status: 200, description: 'Logged out' })
  public async logout(@User('sessionId') sessionId: string): Promise<void> {
    await this.authService.revokeToken(sessionId);
  }
}
