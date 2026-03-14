import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'his2026-jwt-secret-change-in-production',
    });
  }

  async validate(payload: any) {
    return {
      id: payload.id,
      username: payload.username,
      realName: payload.realName,
      userType: payload.userType,
      roleId: payload.roleId,
      permissions: payload.permissions,
    };
  }
}
