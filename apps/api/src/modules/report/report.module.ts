import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportService } from './report.service';
import { ReportController } from './report.controller';
import { Room } from '../room/entities/room.entity';
import { Contract } from '../contract/entities/contract.entity';
import { User } from '../user/entities/user.entity';
import { Allocation } from '../allocation/entities/allocation.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Building } from '../building/entities/building.entity';
import { WorkOrder } from '../work-order/entities/work-order.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Room, Contract, User, Allocation, Campus, Building, WorkOrder]),
  ],
  controllers: [ReportController],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {}
