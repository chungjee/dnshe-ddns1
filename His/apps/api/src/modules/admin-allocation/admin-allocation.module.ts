import { Module } from '@nestjs/common';
import { AdminAllocationController } from './admin-allocation.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Allocation } from '../allocation/entities/allocation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Allocation])],
  controllers: [AdminAllocationController],
})
export class AdminAllocationModule {}
