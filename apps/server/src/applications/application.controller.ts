import { Body, Controller, Delete, Get, Ip, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Authorize } from '../auth/authorize.decorator';
import { unflatten } from '../common';
import { ApplicationService } from './application.service';
import { CreateApplicationDto, UpdateApplicationDto, ApplicationDto, ApplicationListDto } from './application.dto';

@Controller('applications')
@ApiTags('Applications')
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) {}

  @Post()
  @ApiResponse({ status: 201, type: ApplicationDto })
  async create(
    @Body() dto: CreateApplicationDto,
    @Ip() ip: string
  ): Promise<ApplicationDto> {
    return await this.applicationService.create(dto, ip);
  }

  @Get(':id')
  @ApiResponse({ status: 200, type: ApplicationDto })
  async get(@Param('id') id: string): Promise<ApplicationDto> {
    return await this.applicationService.get(id);
  }

  @Get()
  @Authorize('applications.read')
  @ApiBearerAuth()
  @ApiQuery({ name: 'status', enum: ['submitted', 'under_review', 'matched', 'contacted', 'completed'], required: false })
  @ApiQuery({ name: 'take', type: 'number', required: false })
  @ApiQuery({ name: 'skip', type: 'number', required: false })
  @ApiQuery({ name: 'order.createdAt', enum: ['asc', 'desc'], required: false })
  @ApiQuery({ name: 'order.submittedAt', enum: ['asc', 'desc'], required: false })
  @ApiResponse({ status: 200, type: ApplicationListDto })
  async list(@Query() query): Promise<ApplicationListDto> {
    const {
      skip = 0,
      take = 50,
      order = { submittedAt: 'desc' },
      ...where
    } = unflatten(query);
    return await this.applicationService.list({ where, order, take, skip });
  }

  @Patch(':id')
  @Authorize('applications.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: ApplicationDto })
  async update(@Param('id') id: string, @Body() dto: UpdateApplicationDto): Promise<ApplicationDto> {
    return await this.applicationService.update(id, dto);
  }

  @Delete(':id')
  @Authorize('applications.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200 })
  async remove(@Param('id') id: string): Promise<void> {
    await this.applicationService.remove(id);
  }

  @Post(':id/rematch')
  @Authorize('applications.write')
  @ApiBearerAuth()
  @ApiResponse({ status: 200, type: ApplicationDto })
  async rematch(@Param('id') id: string): Promise<ApplicationDto> {
    return await this.applicationService.rematch(id);
  }
}
