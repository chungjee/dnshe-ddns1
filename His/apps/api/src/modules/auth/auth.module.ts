import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SsoService } from './sso.service';
import { SsoController } from './sso.controller';
import { SsoBindService } from './sso-bind.service';
import { SsoBindController } from './sso-bind.controller';
import { User } from '../user/entities/user.entity';
import { Role } from '../role/entities/role.entity';
import { SsoUserMapping } from './entities/sso-user-mapping.entity';
import { UserLevelLog } from '../user/entities/user-level-log.entity';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { EmailService } from '../common/email/email.service';
import { RoleModule } from '../role/role.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, SsoUserMapping, UserLevelLog]),
    PassportModule,
    RoleModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'his2026-jwt-secret-change-in-production',
        signOptions: { expiresIn: '2h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, SsoController, SsoBindController],
  providers: [AuthService, SsoService, SsoBindService, JwtStrategy, LocalStrategy, EmailService],
  exports: [AuthService, SsoService, SsoBindService, EmailService],
})
export class AuthModule {}
