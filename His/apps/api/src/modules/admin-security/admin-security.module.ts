import { Module } from '@nestjs/common';
import { AdminSecurityController } from './admin-security.controller';

@Module({
  controllers: [AdminSecurityController],
})
export class AdminSecurityModule {}
