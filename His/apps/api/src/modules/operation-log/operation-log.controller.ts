import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OperationLogService } from './operation-log.service';
import { QueryOperationLogDto } from './dto/operation-log.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('operation-logs')
@Controller('operation-logs')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OperationLogController {
  constructor(private operationLogService: OperationLogService) {}

  @Get()
  @Permissions('*:*:*') // 仅管理员可访问
  @ApiOperation({ summary: '获取操作日志列表' })
  async findAll(@Query() query: QueryOperationLogDto) {
    return this.operationLogService.findAll(query);
  }
}
