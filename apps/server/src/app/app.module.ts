import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TerminusModule } from '@nestjs/terminus';
import { GracefulShutdownModule } from 'nestjs-graceful-shutdown';
import { AuthModule } from '../auth';
import { DatabaseModule } from '../database';
import { StorageModule } from '../storage';
import appConfig from './app.config';
import { HealthController } from './health.controller';
import { TimeoutInterceptor } from './timeout.interceptor';

@Module({
  imports: [
    GracefulShutdownModule.forRoot(),
    ConfigModule.forRoot({ load: [appConfig] }),
    DatabaseModule.forRoot(),
    StorageModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.getOrThrow('STORAGE')
    }),
    TerminusModule.forRoot(),
    AuthModule,
  ],
  controllers: [
    HealthController,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor }
  ],
})
export class AppModule {}
