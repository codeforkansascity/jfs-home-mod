import { Injectable, NotImplementedException } from '@nestjs/common';
import { Readable } from 'stream';

/* eslint-disable @typescript-eslint/no-unused-vars */

@Injectable()
export class StorageService {

  public getDownloadUrl(key: string): Promise<string> {
    throw new NotImplementedException();
  }
  
  public getUploadUrl(key: string, contentType: string, contentLength: number): Promise<string> {
    throw new NotImplementedException();
  }

  public get(key: string): Promise<Readable> {
    throw new NotImplementedException();
  }

  public put(key: string, contentType: string, contentLength: number, body: Readable): Promise<void> {
    throw new NotImplementedException();
  }

  public remove(key: string): Promise<void> {
    throw new NotImplementedException();
  }
}
