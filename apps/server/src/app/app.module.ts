import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TerminusModule } from '@nestjs/terminus';
import { GracefulShutdownModule } from 'nestjs-graceful-shutdown';
import { ApplicationsApiModule } from 'src/applications';
import { AuthApiModule, AuthCommandModule } from '../auth';
import { DatabaseModule } from '../database';
import { StorageModule } from '../storage';
import appConfig from './app.config';
import { HealthController } from './health.controller';
import { RequestLoggerMiddleware } from './request-logger.middleware';
import { TimeoutInterceptor } from './timeout.interceptor';

@Module({
  imports: [
    // Infrastructure
    ConfigModule.forRoot({ load: [appConfig] }),
    DatabaseModule.forRoot(),
    StorageModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.getOrThrow('STORAGE')
    }),
    GracefulShutdownModule.forRoot(),
    TerminusModule.forRoot(),

    // Features
    AuthApiModule,
    ApplicationsApiModule,
  ],
  controllers: [
    HealthController
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor }
  ]
})
export class AppModule {
  public configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}

@Module({
  imports: [
    // Infrastructure
    ConfigModule.forRoot({ load: [appConfig] }),
    DatabaseModule.forRoot(),
    StorageModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.getOrThrow('STORAGE')
    }),

    // Commands
    AuthCommandModule,
  ]
})
export class AppCommandModule { }
