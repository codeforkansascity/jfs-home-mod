import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { unflatten } from '../common';
import { AuthService } from './auth.service';
import { Authorize } from './authorize.decorator';
import { CreateUserDto, UpdateUserDto, UserDto, UserListDto } from './user.dto';
import { UserService } from './user.service';

@Controller('auth/users')
@ApiTags('Auth')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @Authorize('auth.users.read')
  @ApiBearerAuth()
  @ApiQuery({ name: 'take', type: 'number', required: false })
  @ApiQuery({ name: 'skip', type: 'number', required: false })
  @ApiQuery({ name: 'order.username', enum: ['asc', 'desc'], required: false })
  @ApiQuery({ name: 'order.createdAt', enum: ['asc', 'desc'], required: false })
  @ApiResponse({ status: 200, type: UserListDto })
  public async list(@Query() query): Promise<UserListDto> {
    const {
      skip = 0,
      take = 100,
      order = { username: 'asc' },
      ...where
    } = unflatten(query);
    return await this.userService.list({ where, order, take, skip });
  }

  @Get(':id')
  @Authorize('auth.users.read')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: UserDto })
  public async get(@Param('id') id: string): Promise<UserDto> {
    return await this.userService.get(id);
  }

  @Post()
  @Authorize('auth.users.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 201, type: UserDto })
  async create(@Body() dto: CreateUserDto): Promise<UserDto> {
    const { password, ...userDto } = dto;

    const user = await this.userService.create(userDto);

    if (password) {
      await this.authService.setPassword(user.id, password);
    }

    return user;
  }

  @Put(":id")
  @Authorize('auth.users.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 201, type: UserDto })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto): Promise<UserDto> {
    const { password, ...userDto } = dto;

    const user = await this.userService.update(id, userDto);

    if (password) {
      await this.authService.setPassword(user.id, password);
    }

    return user;
  }

  @Delete(':id')
  @Authorize('auth.users.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200 })
  async remove(@Param('id') id: string): Promise<void> {
    await this.userService.remove(id);
  }
}
