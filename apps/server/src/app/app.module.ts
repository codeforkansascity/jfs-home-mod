import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TerminusModule } from '@nestjs/terminus';
import { GracefulShutdownModule } from 'nestjs-graceful-shutdown';
import { ApplicationsModule } from '../applications';
import { AuthModule } from '../auth';
import { DatabaseModule } from '../database';
import { StorageModule } from '../storage';
import appConfig from './app.config';
import { HealthController } from './health.controller';
import { TimeoutInterceptor } from './timeout.interceptor';

@Module({
  imports: [
    // Infrastructure modules
    ConfigModule.forRoot({ load: [appConfig] }),
    DatabaseModule.forRoot(),
    StorageModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.getOrThrow('STORAGE')
    }),
    TerminusModule.forRoot(),

    // Feature modules
    AuthModule,
    ApplicationsModule,
  ],
  exports: [
    ConfigModule,
    DatabaseModule,
    StorageModule,
    TerminusModule,
    AuthModule,
    ApplicationsModule,
  ]
})
class AppCoreModule { }

@Module({
  imports: [AppCoreModule]
})
export class AppCliModule { }

@Module({
  imports: [
    GracefulShutdownModule.forRoot(),
    AppCoreModule,
  ],
  controllers: [
    HealthController,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor }
  ],
})
export class AppModule { }
