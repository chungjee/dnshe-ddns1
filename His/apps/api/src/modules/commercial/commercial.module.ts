import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Commercial } from './entities/commercial.entity';
import { CommercialService } from './commercial.service';
import { CommercialController } from './commercial.controller';
import { RoomModule } from '../room/room.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Commercial]),
    RoomModule,
    UserModule,
  ],
  controllers: [CommercialController],
  providers: [CommercialService],
  exports: [CommercialService],
})
export class CommercialModule {}
