import { Controller, Get, Post, Body, Param, Put, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ContractService } from './contract.service';
import { CreateContractDto, UpdateContractDto, QueryContractDto } from './dto/contract.dto';

@ApiTags('contracts')
@Controller('contracts')
export class ContractController {
  constructor(private contractService: ContractService) {}

  @Get()
  @ApiOperation({ summary: '获取合同列表' })
  async findAll(@Query() query: QueryContractDto) {
    return this.contractService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取合同详情' })
  async findOne(@Param('id', ParseIntPipe) id: number, @Query('withDeleted') withDeleted: boolean = false) {
    return this.contractService.findOne(id, withDeleted);
  }

  @Post()
  @ApiOperation({ summary: '创建合同' })
  async create(@Body() dto: CreateContractDto) {
    return this.contractService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新合同' })
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateContractDto) {
    return this.contractService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除合同（软删除）' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.contractService.remove(id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: '恢复已删除的合同' })
  async restore(@Param('id', ParseIntPipe) id: number) {
    return this.contractService.restore(id);
  }

  @Get('room/:roomId')
  @ApiOperation({ summary: '根据房间获取合同列表' })
  async findByRoom(@Param('roomId', ParseIntPipe) roomId: number) {
    return this.contractService.findByRoom(roomId);
  }
}
