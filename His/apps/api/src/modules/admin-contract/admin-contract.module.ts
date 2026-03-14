import { Module } from '@nestjs/common';
import { AdminContractController } from './admin-contract.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contract } from '../contract/entities/contract.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Contract])],
  controllers: [AdminContractController],
})
export class AdminContractModule {}
