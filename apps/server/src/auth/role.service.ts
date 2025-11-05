import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityNotFoundError, FindOptionsOrder, FindOptionsWhere, In, Repository } from "typeorm";
import { PermissionService } from "./permission.service";
import { CreateRoleDto, RoleDto, RoleListDto, UpdateRoleDto } from "./role.dto";
import { Role } from "./role.entity";

export interface RoleListOptions {
  where?: FindOptionsWhere<Role>;
  order?: FindOptionsOrder<Role>;
  take?: number;
  skip?: number;
}

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    private readonly permissionService: PermissionService,
  ) { }

  public async list(options: RoleListOptions): Promise<RoleListDto> {
    const [results, total] = await this.roleRepository.findAndCount({
      ...options,
    });

    return {
      results: results.map(entity => this.toDto(entity)),
      total
    };
  }

  public async get(id: string): Promise<RoleDto> {
    const [entity] = await this.roleRepository.find({ where: { id }});
    if (!entity) {
      throw new EntityNotFoundError(Role, { id });
    }

    return this.toDto(entity);
  }

  public async getAll(ids: Array<string>): Promise<Array<RoleDto>> {
    const entities = await this.roleRepository.find({ where: { id: In(ids) }});
    return entities.map(entity => this.toDto(entity));
  }

  public async create(dto: CreateRoleDto): Promise<RoleDto> {
    const { id } = await this.roleRepository.save({
      ...dto,
      permissions: dto.permissions ? this.permissionService.use(dto.permissions) : undefined
    });
    return await this.get(id);
  }

  public async update(id: string, dto: UpdateRoleDto): Promise<RoleDto> {
    await this.roleRepository.update({ id }, {
      ...dto,
      permissions: dto.permissions ? this.permissionService.use(dto.permissions) : undefined
    });
    return await this.get(id);
  }

  public async remove(id: string): Promise<void> {
    const [entity] = await this.roleRepository.find({ where: { id }});
    if (!entity) {
      throw new EntityNotFoundError(Role, { id });
    }

    await this.roleRepository.remove(entity);
  }

  private toDto(entity: Role): RoleDto {
    return {
      id: entity.id,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
      name: entity.name,
      permissions: entity.permissions
    }
  }
}