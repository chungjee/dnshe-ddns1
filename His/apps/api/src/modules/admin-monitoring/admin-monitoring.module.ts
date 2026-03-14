import { Module } from '@nestjs/common';
import { AdminMonitoringController } from './admin-monitoring.controller';

@Module({
  controllers: [AdminMonitoringController],
})
export class AdminMonitoringModule {}
