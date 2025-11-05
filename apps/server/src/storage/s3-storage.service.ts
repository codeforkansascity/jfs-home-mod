import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  ListBucketsCommand,
  PutBucketCorsCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Readable } from 'stream';
import type { S3StorageOptions } from './storage-options.module';
import { StorageService } from './storage.service';

@Injectable()
export class S3StorageService extends StorageService implements OnApplicationBootstrap {
  private readonly client: S3Client;

  constructor(
    private readonly options: S3StorageOptions
  ) {
    super();

    this.client = new S3Client(options.clientConfig);
  }

  public override async getDownloadUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.options.bucket,
      Key: key
    });
    return await getSignedUrl(this.client, command);
  }

  public override async getUploadUrl(
    key: string,
    contentType: string,
    contentLength: number,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.options.bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: contentLength,
    });
    return await getSignedUrl(this.client, command);
  }

  public override async get(key: string): Promise<Readable> {
    const command = new GetObjectCommand({
      Bucket: this.options.bucket,
      Key: key
    });
    const { Body } = await this.client.send(command);
    return Body as Readable;
  }

  public override async put(key: string, contentType: string, contentLength: number, body: Readable): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.options.bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: contentLength,
      Body: body
    });
    await this.client.send(command);
  }

  public override async remove(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.options.bucket,
      Key: key,
    });
    await this.client.send(command);
  }

  public async onApplicationBootstrap(): Promise<void> {
    if (!this.options.createBucket) {
      return;
    }

    const listBucketsResponse = await this.client.send(
      new ListBucketsCommand({}),
    );
    if (
      listBucketsResponse.Buckets?.some((bucket) => bucket.Name === this.options.bucket)
    ) {
      await this.client.send(new CreateBucketCommand({ Bucket: this.options.bucket }));
    }

    await this.client.send(
      new PutBucketCorsCommand({
        Bucket: this.options.bucket,
        CORSConfiguration: {
          CORSRules: [
            {
              AllowedHeaders: ['*'],
              AllowedMethods: ['GET', 'PUT', 'POST', 'HEAD'],
              AllowedOrigins: ['*', 'http://localhost:5173'],
              ExposeHeaders: ['ETag'],
              MaxAgeSeconds: 86400,
            },
          ],
        },
      }),
    );
  }
}
