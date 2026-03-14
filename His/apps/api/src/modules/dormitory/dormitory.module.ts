import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dormitory } from './entities/dormitory.entity';
import { DormitoryService } from './dormitory.service';
import { DormitoryController } from './dormitory.controller';
import { RoomModule } from '../room/room.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Dormitory]),
    RoomModule,
  ],
  controllers: [DormitoryController],
  providers: [DormitoryService],
  exports: [DormitoryService],
})
export class DormitoryModule {}
