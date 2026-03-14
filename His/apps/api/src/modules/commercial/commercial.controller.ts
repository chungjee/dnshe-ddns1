import { Controller, Get, Post, Body, Param, Put, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CommercialService } from './commercial.service';
import { CreateCommercialDto, UpdateCommercialDto, QueryCommercialDto } from './dto/commercial.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('commercial')
@Controller('commercial')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CommercialController {
  constructor(private commercialService: CommercialService) {}

  @Get()
  @ApiOperation({ summary: '获取商业用房列表' })
  async findAll(@Query() query: QueryCommercialDto) {
    return this.commercialService.findAll(query.page, query.limit, {
      roomId: query.roomId,
      status: query.status,
      keyword: query.keyword,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取商业用房详情' })
  async findOne(@Param('id') id: number) {
    return this.commercialService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: '创建商业用房' })
  async create(@Body() createCommercialDto: CreateCommercialDto) {
    return this.commercialService.create(createCommercialDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新商业用房' })
  async update(@Param('id') id: number, @Body() updateCommercialDto: UpdateCommercialDto) {
    return this.commercialService.update(+id, updateCommercialDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除商业用房' })
  async remove(@Param('id') id: number) {
    return this.commercialService.remove(+id);
  }
}
