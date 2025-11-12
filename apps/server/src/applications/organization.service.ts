import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityNotFoundError, FindOptionsOrder, FindOptionsWhere, Repository } from 'typeorm';
import { CreateOrganizationDto, UpdateOrganizationDto, OrganizationDto, OrganizationListDto } from './organization.dto';
import { Organization } from './organization.entity';

export interface OrganizationListOptions {
  where?: FindOptionsWhere<Organization>;
  order?: FindOptionsOrder<Organization>;
  take?: number;
  skip?: number;
}

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  public async list(options: OrganizationListOptions): Promise<OrganizationListDto> {
    const [results, total] = await this.organizationRepository.findAndCount({
      ...options,
    });

    return {
      results: results.map((entity) => this.toDto(entity)),
      total
    };
  }

  public async get(id: string): Promise<OrganizationDto> {
    const entity = await this.organizationRepository.findOne({
      where: { id }
    });

    if (!entity) {
      throw new EntityNotFoundError(Organization, { id });
    }

    return this.toDto(entity);
  }

  public async create(dto: CreateOrganizationDto): Promise<OrganizationDto> {
    const { id } = await this.organizationRepository.save(dto);
    return await this.get(id);
  }

  public async update(id: string, dto: UpdateOrganizationDto): Promise<OrganizationDto> {
    await this.organizationRepository.update({ id }, dto);
    return await this.get(id);
  }

  public async remove(id: string): Promise<void> {
    const entity = await this.organizationRepository.findOne({ where: { id } });

    if (!entity) {
      throw new EntityNotFoundError(Organization, { id });
    }

    await this.organizationRepository.remove(entity);
  }

  private toDto(entity: Organization): OrganizationDto {
    return {
      id: entity.id,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
      name: entity.name,
      description: entity.description,
      logoUrl: entity.logoUrl,
      email: entity.email,
      phone: entity.phone,
      website: entity.website,
      active: entity.active,
      serviceTypes: entity.serviceTypes,
      maxIncome: entity.maxIncome,
      serviceArea: entity.serviceArea,
    };
  }
}
