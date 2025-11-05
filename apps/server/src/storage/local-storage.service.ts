import { Injectable, NotFoundException } from "@nestjs/common";
import { createReadStream, existsSync } from "fs";
import { mkdir, rm, writeFile } from 'fs/promises';
import { dirname, join } from "path";
import { Readable } from "stream";
import type { LocalStorageOptions } from "./storage-options.module";
import { StorageService } from "./storage.service";

@Injectable()
export class LocalStorageService extends StorageService {

  constructor(
    private readonly options: LocalStorageOptions
  ) {
    super();
  }

  public override async getDownloadUrl(key: string): Promise<string> {
    return `${this.options.host}/storage/${key}`;
  }

  public override async getUploadUrl(key: string): Promise<string> {
    return `${this.options.host}/storage/${key}`;
  }

  public override async get(key: string): Promise<Readable> {
    const filePath = join(this.options.directory, key);
    if (!existsSync(filePath)) {
      throw new NotFoundException(`File ${filePath} does not exist`);
    }

    return createReadStream(filePath);
  }

  public override async put(key: string, contentType: string, contentLength: number, data: Readable): Promise<void> {
    const filePath = join(this.options.directory, key);
    const dir = dirname(filePath);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }

    await writeFile(filePath, data);
  }

  public override async remove(key: string): Promise<void> {
    const filePath = join(this.options.directory, key);
    if (!existsSync(filePath)) {
      throw new NotFoundException(`File ${filePath} does not exist`);
    }

    await rm(filePath);
  }
}