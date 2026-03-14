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

  @Get('utilization')
  @ApiOperation({ summary: '房源利用率报表' })
  @ApiQuery({ name: 'campus_id', required: false, type: Number })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'group_by', required: false, enum: ['date', 'month', 'year', 'campus', 'building_type'] })
  async getUtilization(@Query() query: HousingUtilizationQueryDto) {
    return this.reportService.getHousingUtilization(query);
  }

  @Get('revenue')
  @ApiOperation({ summary: '收入报表' })
  @ApiQuery({ name: 'campus_id', required: false, type: Number })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'group_by', required: false, enum: ['date', 'month', 'year', 'campus', 'building_type'] })
  async getRevenue(@Query() query: RevenueQueryDto) {
    return this.reportService.getRevenue(query);
  }

  @Get('work-orders')
  @ApiOperation({ summary: '工单报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'processing', 'completed', 'closed', 'cancelled'] })
  @ApiQuery({ name: 'priority', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'group_by', required: false, enum: ['date', 'month', 'year', 'campus', 'building_type'] })
  async getWorkOrders(@Query() query: MaintenanceQueryDto) {
    return this.reportService.getMaintenance(query);
  }

  @Get('contracts')
  @ApiOperation({ summary: '合同报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'expired', 'terminated'] })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'group_by', required: false, enum: ['date', 'month', 'year', 'campus', 'building_type'] })
  async getContracts(@Query() query: ContractsQueryDto) {
    return this.reportService.getContracts(query);
  }

  @Get('personnel')
  @ApiOperation({ summary: '人员报表' })
  @ApiQuery({ name: 'user_type', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  @ApiQuery({ name: 'department_id', required: false, type: Number })
  @ApiQuery({ name: 'group_by', required: false, enum: ['date', 'month', 'year', 'campus', 'building_type', 'department'] })
  async getPersonnel(@Query() query: OccupancyQueryDto) {
    return this.reportService.getOccupancy(query);
  }

  @Get('utilization/export')
  @ApiOperation({ summary: '导出房源利用率报表' })
  @ApiQuery({ name: 'campus_id', required: false, type: Number })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'group_by', required: false, enum: ['date', 'month', 'year', 'campus', 'building_type'] })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportUtilization(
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

  @Get('revenue/export')
  @ApiOperation({ summary: '导出收入报表' })
  @ApiQuery({ name: 'campus_id', required: false, type: Number })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'group_by', required: false, enum: ['date', 'month', 'year', 'campus', 'building_type'] })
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

  @Get('work-orders/export')
  @ApiOperation({ summary: '导出工单报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'processing', 'completed', 'closed', 'cancelled'] })
  @ApiQuery({ name: 'priority', required: false, enum: ['low', 'medium', 'high', 'urgent'] })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportWorkOrders(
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

  @Get('contracts/export')
  @ApiOperation({ summary: '导出合同报表' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'expired', 'terminated'] })
  @ApiQuery({ name: 'start_date', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'end_date', required: false, example: '2024-12-31' })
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

  @Get('personnel/export')
  @ApiOperation({ summary: '导出人员报表' })
  @ApiQuery({ name: 'user_type', required: false, enum: ['faculty', 'student', 'staff', 'admin'] })
  @ApiQuery({ name: 'department_id', required: false, type: Number })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'excel'] })
  @Header('Content-Type', 'text/csv')
  async exportPersonnel(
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
