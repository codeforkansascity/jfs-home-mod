import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityNotFoundError, FindOptionsOrder, FindOptionsWhere, In, Repository } from 'typeorm';
import { CreateUserDto, UpdateUserDto, UserDto, UserListDto } from './user.dto';
import { User } from './user.entity';

export interface UserListOptions {
  where?: FindOptionsWhere<User>;
  order?: FindOptionsOrder<User>;
  take?: number;
  skip?: number;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  public async list(options: UserListOptions): Promise<UserListDto> {
    const [results, total] = await this.userRepository.findAndCount({
      ...options,
    });

    return {
      results: results.map((entity) => this.toDto(entity)),
      total
    };
  }

  public async get(id: string): Promise<UserDto> {
    const [entity] = await this.userRepository.find({ where: { id }, relations: { role: true }});
    if (!entity) {
      throw new EntityNotFoundError(User, { id });
    }

    return this.toDto(entity);
  }

  public async getAll(ids: Array<string>): Promise<Array<UserDto>> {
    const entities = await this.userRepository.find({ where: { id: In(ids) }, relations: { role: true }});
    return entities.map(entity => this.toDto(entity));
  }

  public async create(dto: CreateUserDto): Promise<UserDto> {
    const { id } = await this.userRepository.save(dto);
    return await this.get(id);
  }

  public async update(id: string, dto: UpdateUserDto): Promise<UserDto> {
    await this.userRepository.update({ id }, dto);
    return await this.get(id);
  }

  public async remove(id: string): Promise<void> {
    const [entity] = await this.userRepository.find({ where: { id }});
    if (!entity) {
      throw new EntityNotFoundError(User, { id });
    }

    await this.userRepository.remove(entity);
  }

  private toDto(entity: User): UserDto {
    return {
      id: entity.id,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.createdAt.toISOString(),
      username: entity.username,
      isSuperUser: entity.isSuperUser,
      role: entity.role
        ? { id: entity.role.id, name: entity.role.name }
        : undefined,
    }
  }
}
