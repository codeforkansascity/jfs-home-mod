import { DynamicModule, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER } from "@nestjs/core";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EntityClassOrSchema } from "@nestjs/typeorm/dist/interfaces/entity-class-or-schema.type";
import { AppConfig } from "../app";
import migrations from '../migrations';
import { EntityNotFoundExceptionFilter } from "./entity-not-found-exception.filter";

@Module({})
export class DatabaseModule {
  public static forRoot(): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory(config: ConfigService<AppConfig>) {
            return {
              ...config.getOrThrow('DATA_SOURCE'),
              autoLoadEntities: true,
              migrations,
            };
          },
          extraProviders: [
            
          ]
        })
      ],
      providers: [
        { provide: APP_FILTER, useClass: EntityNotFoundExceptionFilter },
      ],
      exports: []
    };
  }

  public static forFeature(...entities: Array<EntityClassOrSchema>): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [TypeOrmModule.forFeature(entities)],
      providers: [],
      exports: [TypeOrmModule],
    };
  }
}