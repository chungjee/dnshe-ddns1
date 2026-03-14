import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // 如果没有要求权限，则允许访问
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // 没有用户信息，说明 JWT 验证未通过或未使用 JWT 守卫
    if (!user) {
      return true; // 让 JWT 守卫处理认证
    }

    // 系统管理员拥有所有权限 (检查 *:*:* 或 admin 类型)
    if (user.userType === 'admin' || (user.permissions && user.permissions.includes('*:*:*'))) {
      return true;
    }

    // 获取用户权限列表（从 JWT token 中获取）
    const userPermissions = user.permissions || [];

    // 检查用户是否拥有所需权限之一
    const hasPermission = requiredPermissions.some((permission) => 
      userPermissions.includes(permission) || userPermissions.includes('*:*:*')
    );

    if (!hasPermission) {
      throw new ForbiddenException('权限不足');
    }

    return true;
  }
}
