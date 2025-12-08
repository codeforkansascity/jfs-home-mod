import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Authorize } from '../auth/authorize.decorator';
import { unflatten } from '../common';
import { OrganizationService } from './organization.service';
import { CreateOrganizationDto, UpdateOrganizationDto, OrganizationDto, OrganizationListDto } from './organization.dto';

@Controller('organizations')
@ApiTags('Organizations')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get()
  @Authorize('organizations.read')
  @ApiBearerAuth()
  @ApiQuery({ name: 'isActive', type: 'boolean', required: false })
  @ApiQuery({ name: 'take', type: 'number', required: false })
  @ApiQuery({ name: 'skip', type: 'number', required: false })
  @ApiQuery({ name: 'order.name', enum: ['asc', 'desc'], required: false })
  @ApiQuery({ name: 'order.createdAt', enum: ['asc', 'desc'], required: false })
  @ApiResponse({ status: 200, type: OrganizationListDto })
  async list(@Query() query): Promise<OrganizationListDto> {
    const {
      skip = 0,
      take = 100,
      order = { name: 'asc' },
      ...where
    } = unflatten(query);
    return await this.organizationService.list({ where, order, take, skip });
  }

  @Get(':id')
  @Authorize('organizations.read')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: OrganizationDto })
  async get(@Param('id') id: string): Promise<OrganizationDto> {
    return await this.organizationService.get(id);
  }

  @Post()
  @Authorize('organizations.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 201, type: OrganizationDto })
  async create(@Body() dto: CreateOrganizationDto): Promise<OrganizationDto> {
    return await this.organizationService.create(dto);
  }

  @Put(':id')
  @Authorize('organizations.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: OrganizationDto })
  async update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto): Promise<OrganizationDto> {
    return await this.organizationService.update(id, dto);
  }

  @Delete(':id')
  @Authorize('organizations.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200 })
  async remove(@Param('id') id: string): Promise<void> {
    await this.organizationService.remove(id);
  }
}
