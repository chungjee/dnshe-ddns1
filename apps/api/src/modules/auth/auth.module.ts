import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SsoService } from './sso.service';
import { SsoController } from './sso.controller';
import { User } from '../user/entities/user.entity';
import { Role } from '../role/entities/role.entity';
import { SsoUserMapping } from './entities/sso-user-mapping.entity';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, SsoUserMapping]),
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default-secret',
      signOptions: { expiresIn: '2h' },
    }),
  ],
  controllers: [AuthController, SsoController],
  providers: [AuthService, SsoService, JwtStrategy, LocalStrategy],
  exports: [AuthService, SsoService],
})
export class AuthModule {}
