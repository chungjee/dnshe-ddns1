import { Module } from '@nestjs/common';
import { AdminWorkOrderController } from './admin-work-order.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkOrder } from '../work-order/entities/work-order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkOrder])],
  controllers: [AdminWorkOrderController],
})
export class AdminWorkOrderModule {}
