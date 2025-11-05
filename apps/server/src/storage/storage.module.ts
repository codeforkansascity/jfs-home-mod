import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocalStorageController } from './local-storage.controller';
import { LocalStorageService } from './local-storage.service';
import { Media } from './media.entity';
import { MediaService } from './media.service';
import { S3StorageService } from './s3-storage.service';
import { STORAGE_OPTIONS, StorageOptions, StorageOptionsModule } from './storage-options.module';
import { StorageService } from './storage.service';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([Media])
  ],
  controllers: [LocalStorageController],
  providers: [
    { provide: StorageService,
      inject: [STORAGE_OPTIONS, ConfigService],
      useFactory: (options: StorageOptions) => options.provider === 's3' ? new S3StorageService(options) : new LocalStorageService(options) 
    },
    MediaService
  ],
  exports: [StorageService, MediaService]
})
export class StorageModule extends StorageOptionsModule { }
