import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AppConfig } from "../app";
import { DatabaseModule } from "../database";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./jwt.strategy";
import { LocalStrategy } from "./local.strategy";
import { PermissionService } from "./permission.service";
import { RoleController } from "./role.controller";
import { Role } from "./role.entity";
import { RoleService } from "./role.service";
import { UserSession } from "./user-session.entity";
import { UserController } from "./user.controller";
import { User } from "./user.entity";
import { UserService } from "./user.service";
import { CreateUserCommand } from "./create-user.command";

@Module({
  imports: [
    ConfigModule,
    DatabaseModule.forFeature(User, UserSession, Role),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig>) => config.getOrThrow('JWT')
    }),
  ],
  providers: [AuthService, UserService, LocalStrategy, JwtStrategy, RoleService, PermissionService],
  exports: [AuthService, UserService, RoleService, PermissionService, JwtModule]
})
export class AuthModule { }

@Module({
  imports: [
    AuthModule,
  ],
  controllers: [AuthController, UserController, RoleController],
})
export class AuthApiModule { }

@Module({
  imports: [
    AuthModule,
  ],
  providers: [CreateUserCommand]
})
export class AuthCommandModule { }