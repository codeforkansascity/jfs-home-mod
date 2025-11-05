import { S3ClientConfig } from "@aws-sdk/client-s3";
import { ConfigurableModuleBuilder } from "@nestjs/common";

export interface S3StorageOptions {
  provider: 's3';
  clientConfig: S3ClientConfig;
  bucket: string;
  createBucket: boolean;
}

export interface LocalStorageOptions {
  provider: 'local';
  host: string;
  directory: string;
}

export type StorageOptions = S3StorageOptions | LocalStorageOptions;

export const { ConfigurableModuleClass: StorageOptionsModule, MODULE_OPTIONS_TOKEN: STORAGE_OPTIONS } = new ConfigurableModuleBuilder<StorageOptions>().setClassMethodName('forRoot').build();