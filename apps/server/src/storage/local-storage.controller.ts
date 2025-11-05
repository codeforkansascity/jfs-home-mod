import { Controller, Delete, Get, Put, Req, StreamableFile } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import type { Request } from 'express';
import { basename } from "node:path";
import { Stream } from "node:stream";
import { StorageService } from "./storage.service";

@Controller('storage')
@ApiExcludeController()
export class LocalStorageController {
  constructor(
    private readonly storageService: StorageService
  ) { }

  @Get('*')
  public async download(@Req() request: Request): Promise<StreamableFile> {
    const key = request.path.replace('/storage', '');
    return new StreamableFile(await this.storageService.get(key));
  }

  @Put('*')
  public async upload(@Req() request: Request): Promise<void> {
    const key = request.path.replace('/storage', '');
    const filename = basename(key);

    await this.storageService.put(key, filename, request.readableLength, Stream.Readable.from(request));
  }

  @Delete('*')
  public async remove(@Req() request: Request): Promise<void> {
    const key = request.path.replace('/storage', '');
    await this.storageService.remove(key);
  }
}