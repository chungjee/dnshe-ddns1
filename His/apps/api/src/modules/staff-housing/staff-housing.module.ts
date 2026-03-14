import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StaffHousing } from './entities/staff-housing.entity';
import { StaffHousingService } from './staff-housing.service';
import { StaffHousingController } from './staff-housing.controller';
import { UserModule } from '../user/user.module';
import { RoomModule } from '../room/room.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([StaffHousing]),
    UserModule,
    RoomModule,
  ],
  controllers: [StaffHousingController],
  providers: [StaffHousingService],
  exports: [StaffHousingService],
})
export class StaffHousingModule {}
