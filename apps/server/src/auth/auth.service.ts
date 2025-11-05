import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { add, isAfter } from 'date-fns';
import { EntityNotFoundError, ILike, Repository } from 'typeorm';
import { AccessToken, AuthUserDto } from './auth.dto';
import { PermissionService } from './permission.service';
import { UserSession } from './user-session.entity';
import { User } from './user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(UserSession) private readonly userSessionRepository: Repository<UserSession>,
    private readonly permissionService: PermissionService,
  ) {}

  public async setPassword(id: string, password: string): Promise<void> {
    const salt = await bcrypt.genSalt();
    await this.userRepository.update(id, {
      password: await bcrypt.hash(password, salt),
    });
  }

  public async authenticateWithPassword(username: string, password: string): Promise<string> {
    const [user] = await this.userRepository.find({ 
      where: { username: ILike(username) }, 
      select: { id: true, password: true }
    });

    if (!user) {
      throw new UnauthorizedException();
    }
    if (!(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException();
    }

    return user.id;
  }

  public async generateToken(userId: string): Promise<AccessToken> {
    const [user] = await this.userRepository.find({ where: { id: userId  }, relations: { role: true }});
    if (!user) {
      throw new EntityNotFoundError(User, { id: userId });
    }
    
    const expiresAt = add(new Date(), { days: 1 });
    const userSession = await this.userSessionRepository.save({
      userId,
      expiresAt
    });

    return { 
      sub: userSession.id, 
      username: user.username, 
      role: user.role?.name, 
      permissions: user.isSuperUser 
        ? this.permissionService.getAll() 
        : this.permissionService.use(user.role?.permissions || []) 
    };
  }

  public async validateToken(payload: AccessToken): Promise<AuthUserDto> {
    const [session] = await this.userSessionRepository.find({
      where: { id: payload.sub },
      relations: {
        user: {
          role: true
        }
      }
    });

    if (!session || session.isExpired) {
      throw new Error('Invalid token');
    }
    if (isAfter(new Date(), session.expiresAt)) {
      await this.userSessionRepository.update({ id: session.id }, { isExpired: true });
      throw new Error('Invalid token');
    }

    return { 
      id: session.userId, 
      roleId: session.user.roleId, 
      sessionId: session.id, 
      isSuperUser: session.user.isSuperUser,
      permissions: session.user.role?.permissions || []
    };
  }

  public async revokeToken(id: string): Promise<void> {
    await this.userSessionRepository.update({ id }, { isExpired: true });
  }

  // async refreshWithRotation(oldSessionId: number, userId: number) {
  //   const oldSession = await this.userSessionService.getSession(oldSessionId);
  //   if (!oldSession) {
  //     throw new UnauthorizedException('Session not found or expired');
  //   }

  //   await this.userSessionService.expireSession(oldSessionId);

  //   const user = await this.userService.findById(userId);
  //   if (!user) {
  //     throw new UnauthorizedException('User not found');
  //   }

  //   const newSession = await this.userSessionService.createSession(user);

  //   const payload = { sub: newSession.id };
  //   return {
  //     access_token: this.jwtService.sign(payload),
  //   };
  // }
}
