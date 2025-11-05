import { Body, Controller, Delete, Get, Param, Post, Put, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger";
import { unflatten } from "../common";
import { Authorize } from "./authorize.decorator";
import { PermissionService } from "./permission.service";
import { CreateRoleDto, RoleDto, RoleListDto, UpdateRoleDto } from "./role.dto";
import { RoleService } from "./role.service";

@Controller('auth/roles')
@ApiTags('Auth')
export class RoleController {
  constructor(
    private readonly roleService: RoleService,
    private readonly permissionsService: PermissionService
  ) { }

  @Get('permissions')
  @Authorize('auth.roles.read')
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'listPermissions' })
  @ApiResponse({ status: 200, isArray: true, type: String })
  public listPermissions(): Array<string> {
    return this.permissionsService.getAll();
  }

  @Get()
  @Authorize('auth.roles.read')
  @ApiBearerAuth()
  @ApiQuery({ name: 'take', type: 'number', required: false })
  @ApiQuery({ name: 'skip', type: 'number', required: false })
  @ApiQuery({ name: 'order.name', enum: ['asc', 'desc'], required: false })
  @ApiQuery({ name: 'order.createdAt', enum: ['asc', 'desc'], required: false })
  @ApiResponse({ status: 200, type: RoleListDto })
  public async list(@Query() query): Promise<RoleListDto> {
    const {
      skip = 0,
      take = 100,
      order = { name: 'asc' },
      ...where
    } = unflatten(query);
    return await this.roleService.list({ where, order, take, skip });
  }

  @Get(':id')
  @Authorize('auth.roles.read')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: RoleDto })
  public async get(@Param('id') id: string): Promise<RoleDto> {
    return await this.roleService.get(id);
  }

  @Post()
  @Authorize('auth.roles.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 201, type: RoleDto })
  public async create(@Body() dto: CreateRoleDto): Promise<RoleDto> {
    return await this.roleService.create(dto);
  }

  @Put(':id')
  @Authorize('auth.roles.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 201, type: RoleDto })
  public async update(@Param('id') id: string, @Body() dto: UpdateRoleDto): Promise<RoleDto> {
    return await this.roleService.update(id, dto);
  }

  @Delete(':id')
  @Authorize('auth.roles.write')
  @ApiBearerAuth()
  public async remove(@Param('id') id: string): Promise<void> {
    await this.roleService.remove(id);
  }
}