import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SsoBindService } from '../sso-bind.service';

@Injectable()
export class TempTokenGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private ssoBindService: SsoBindService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['x-sso-temp-token'];

    if (!token) {
      throw new UnauthorizedException('缺少临时 Token');
    }

    try {
      const payload = await this.ssoBindService.verifyTempToken(token);
      
      // 将用户信息添加到 request 对象
      request.ssoUserId = payload.ssoUserId;
      request.ssoUserName = payload.ssoUserName;
      request.ssoTempToken = token;

      return true;
    } catch (error) {
      throw new UnauthorizedException('临时 Token 无效或已过期');
    }
  }
}
