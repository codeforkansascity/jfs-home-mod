import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { randomUUID } from "crypto";
import { basename, extname } from "path";
import { EntityNotFoundError, In, Repository } from "typeorm";
import { CreateMediaDto, MediaDto, MediaUploadDto, UpdateMediaDto, UploadMediaDto } from "./media.dto";
import { Media } from "./media.entity";
import { StorageService } from "./storage.service";

@Injectable()
export class MediaService {
  private log = new Logger('MediaService');

  constructor(
    @InjectRepository(Media) private readonly mediaRepository: Repository<Media>,
    private readonly storage: StorageService
  ) { }

  public async get(id: string): Promise<MediaDto> {
    const [entity] = await this.mediaRepository.find({
      where: { id }
    });
    if (!entity) {
      throw new EntityNotFoundError(Media, { id });
    }

    return await this.toDto(entity);
  }

  public async getAll(ids: Array<string>): Promise<Array<MediaDto>> {
    const entities = await this.mediaRepository.find({
      where: { id: In(ids) }
    });

    return await Promise.all(entities.map(entity => this.toDto(entity)));
  }

  public async upload(basePath: string, dto: UploadMediaDto): Promise<MediaUploadDto> {
    const extName = extname(dto.fileName);
    const baseName = basename(dto.fileName, extName);
    const key = `${basePath}/${baseName}_${randomUUID()}${extName}`;

    const uploadUrl = await this.storage.getUploadUrl(key, dto.contentType, dto.contentSize);

    return { key, uploadUrl };
  }

  public async create(dto: CreateMediaDto): Promise<MediaDto> {
    const entity = await this.mediaRepository.save(dto);
    return await this.get(entity.id);
  }

  public async update(id: string, dto: UpdateMediaDto): Promise<MediaDto> {
    await this.mediaRepository.update(id, dto);
    return await this.get(id);
  }

  public async remove(id: string): Promise<void> {
    const entity = await this.mediaRepository.findOneByOrFail({ id });

    try {
      await this.storage.remove(entity.key);
    }
    catch (error) {
      this.log.warn('Failed to remove media from storage', error);
    }

    await this.mediaRepository.remove(entity);
  }

  private async toDto(entity: Media): Promise<MediaDto> {
    return {
      id: entity.id,
      url: await this.storage.getDownloadUrl(entity.key),
      name: entity.name,
      contentType: entity.contentType,
      contentSize: entity.contentSize,
    }
  }
}