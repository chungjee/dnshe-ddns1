import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ApplicationService } from './application.service';
import { CreateApplicationDto, UpdateApplicationDto, ReviewApplicationDto, QueryApplicationDto } from './dto/application.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('applications')
@Controller('applications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ApplicationController {
  constructor(private applicationService: ApplicationService) {}

  @Get()
  @ApiOperation({ summary: '获取申请列表' })
  async findAll(@Query() query: QueryApplicationDto) {
    return this.applicationService.findAll(query.page, query.limit, {
      applicantId: query.applicantId,
      applicantType: query.applicantType,
      status: query.status,
      keyword: query.keyword,
      withDeleted: query.withDeleted,
    });
  }

  @Get('my')
  @ApiOperation({ summary: '获取我的申请' })
  async findMyApplications(
    @Query('applicantId') applicantId: number,
    @Query('status') status?: string,
  ) {
    return this.applicationService.findByApplicant(applicantId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取申请详情' })
  async findOne(@Param('id') id: number) {
    return this.applicationService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: '创建申请' })
  async create(@Body() createApplicationDto: CreateApplicationDto) {
    return this.applicationService.create(createApplicationDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新申请' })
  async update(@Param('id') id: number, @Body() updateApplicationDto: UpdateApplicationDto) {
    return this.applicationService.update(+id, updateApplicationDto);
  }

  @Post(':id/review')
  @ApiOperation({ summary: '审核申请' })
  async review(@Param('id') id: number, @Body() reviewApplicationDto: ReviewApplicationDto) {
    return this.applicationService.review(+id, reviewApplicationDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除申请' })
  async remove(@Param('id') id: number) {
    return this.applicationService.remove(+id);
  }
}
