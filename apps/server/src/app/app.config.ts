import { JwtModuleOptions } from '@nestjs/jwt';
import * as dotenv from 'dotenv';
import { join } from 'path';
import { DataSourceOptions } from 'typeorm';
import { StorageOptions } from '../storage';

dotenv.config({ path: join(__dirname, '../../../../.env')});

export interface AppConfig {

  /**
   * The name of the app.
   */
  APP_NAME: string;

  /**
   * The route prefix applied to api routes.
   */
  API_PREFIX?: string;

  /**
   * The route prefix applied to admin application.
   */
  ADMIN_PREFIX?: string;

  /**
   * The public hostname for the application.
   */
  HOST: string;

  /**
   * The port number to bind the application to.
   */
  PORT: number;

  /**
   * The maximum size of json or text requests sent to the api.
   */
  REQUEST_LIMIT: string;

  /**
   * The maximum amount of time in milliseconds to allow a request to live. Once the timeout is reached, the
   * request will be terminated.
   */
  REQUEST_TIMEOUT?: number;

  /**
   * Options used to determine what type of database the app connects to and
   * how to connect.
   */
  DATA_SOURCE?: DataSourceOptions;

  /**
   * Options used to connect to the storage service.
   */
  STORAGE?: StorageOptions;

  /**
   * Options used to configure the JWT module.
   */
  JWT: JwtModuleOptions;
}

export default (): AppConfig => ({
  APP_NAME: 'admin-template-v2',
  API_PREFIX: 'api',
  ADMIN_PREFIX: 'admin',
  HOST: process.env.HOST || `http://localhost:${process.env.PORT || '3001'}`,
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 3001,
  REQUEST_LIMIT: process.env.REQUEST_LIMIT || '5mb',
  REQUEST_TIMEOUT: process.env.REQUEST_TIMEOUT ? parseInt(process.env.REQUEST_TIMEOUT) : undefined,
  DATA_SOURCE: {
    type: 'postgres',
    url: process.env.DATABASE_URL,
    ssl:
      process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : false,
    migrationsRun: true,
    logging: process.env.DATABASE_LOGS === '1',
  },
  STORAGE: process.env.STORAGE_PROVIDER === 's3'
    ? { 
      provider: 's3', 
      clientConfig: {
        endpoint: process.env.S3_ENDPOINT || 'https://s3.us-east-1.amazonaws.com',
        region: process.env.S3_REGION || 'us-east-1',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID!,
          secretAccessKey: process.env.S3_ACCESS_KEY_SECRET!,
        },
        forcePathStyle: process.env.NODE_ENV !== 'production',
      },
      bucket: process.env.S3_BUCKET!,
      createBucket: process.env.NODE_ENV !== 'production'
    }
    : { 
      provider: 'local', 
      host: process.env.HOST || `http://localhost:${process.env.PORT || '3001'}`,
      directory: process.env.STORAGE_DIR || './storage' 
    },
  JWT: {
    secret: process.env.JWT_SECRET
  },
});
