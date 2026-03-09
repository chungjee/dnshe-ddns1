import { Controller, Get, Query, Res, Header } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { Parser } from 'json2csv';
import { ReportService } from './report.service';
import {
  HousingUtilizationQueryDto,
  RevenueQueryDto,
  MaintenanceQueryDto,
  ContractsQueryDto,
  OccupancyQueryDto,
} from './dto/report.dto';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportController {
  constructor(private reportService: ReportService) {}

  @Get('housing-utilization')
  @ApiOperation({ summary: '房源利用率报表' })
  @ApiQuery({ name: 'campusId', required: false, type: Number })
  @ApiQuery({ name: 'buildingId', required: false, type: Number })
  @ApiQuery({ name: 'usageType', required: false, type: String })
  async getHousingUtilization(@Query() query: HousingUtilizationQueryDto) {
    return this.reportService.getHousingUtilization(query);
  }

  @Get('housing-utilization/export')
  @ApiOperation({ summary: '导出房源利用率报表' })
  @ApiQuery({ name: 'campusId', required: false, type: Number })
  @ApiQuery({ name: 'buildingId', required: false, type: Number })
  @ApiQuery({ name: 'usageType', required: false, type: String })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportHousingUtilization(
    @Query() query: HousingUtilizationQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getHousingUtilization(query);
    const filename = `房源利用率报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('revenue')
  @ApiOperation({ summary: '收入报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'commercialId', required: false, type: Number })
  async getRevenue(@Query() query: RevenueQueryDto) {
    return this.reportService.getRevenue(query);
  }

  @Get('revenue/export')
  @ApiOperation({ summary: '导出收入报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'commercialId', required: false, type: Number })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportRevenue(
    @Query() query: RevenueQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getRevenue(query);
    const filename = `收入报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('maintenance')
  @ApiOperation({ summary: '工单报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'processing', 'completed', 'closed'] })
  @ApiQuery({ name: 'priority', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  async getMaintenance(@Query() query: MaintenanceQueryDto) {
    return this.reportService.getMaintenance(query);
  }

  @Get('maintenance/export')
  @ApiOperation({ summary: '导出工单报表' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'processing', 'completed', 'closed'] })
  @ApiQuery({ name: 'priority', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportMaintenance(
    @Query() query: MaintenanceQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getMaintenance(query);
    const filename = `工单报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('contracts')
  @ApiOperation({ summary: '合同报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'expired', 'terminated'] })
  @ApiQuery({ name: 'expiringDays', required: false, type: Number, example: 30 })
  async getContracts(@Query() query: ContractsQueryDto) {
    return this.reportService.getContracts(query);
  }

  @Get('contracts/export')
  @ApiOperation({ summary: '导出合同报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'expired', 'terminated'] })
  @ApiQuery({ name: 'expiringDays', required: false, type: Number, example: 30 })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportContracts(
    @Query() query: ContractsQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getContracts(query);
    const filename = `合同报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }

  @Get('occupancy')
  @ApiOperation({ summary: '人员报表' })
  @ApiQuery({ name: 'deptId', required: false, type: Number })
  @ApiQuery({ name: 'userType', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  async getOccupancy(@Query() query: OccupancyQueryDto) {
    return this.reportService.getOccupancy(query);
  }

  @Get('occupancy/export')
  @ApiOperation({ summary: '导出人员报表' })
  @ApiQuery({ name: 'deptId', required: false, type: Number })
  @ApiQuery({ name: 'userType', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportOccupancy(
    @Query() query: OccupancyQueryDto,
    @Query('format') format: string = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.reportService.getOccupancy(query);
    const filename = `人员报表_${new Date().toISOString().slice(0, 10)}.${format}`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    const parser = new Parser();
    const csv = parser.parse(data.details);
    return res.send(csv);
  }
}
