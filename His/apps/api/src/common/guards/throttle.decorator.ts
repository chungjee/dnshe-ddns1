import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const THROTTLER_LIMIT_KEY = 'throttler:limit';
export const THROTTLER_TTL_KEY = 'throttler:ttl';

export const Throttle = (limit: number, ttl: number) => {
  return (target: any, key?: string, descriptor?: any) => {
    Reflect.defineMetadata(THROTTLER_LIMIT_KEY, limit, descriptor?.value || target);
    Reflect.defineMetadata(THROTTLER_TTL_KEY, ttl, descriptor?.value || target);
  };
};

@Injectable()
export class ThrottlerStrictGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const limit = this.reflector.get<number>(THROTTLER_LIMIT_KEY, context.getHandler());
    const ttl = this.reflector.get<number>(THROTTLER_TTL_KEY, context.getHandler());

    if (!limit || !ttl) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const ip = request.ip;
    const key = `throttle:${ip}:${context.getClass().name}:${context.getHandler().name}`;

    // Simple in-memory storage (use Redis in production)
    const storage = global.throttleStorage || (global.throttleStorage = new Map<string, { count: number; resetAt: number }>());
    const record = storage.get(key);
    const now = Date.now();

    if (!record || now > record.resetAt) {
      storage.set(key, { count: 1, resetAt: now + ttl * 1000 });
      return true;
    }

    if (record.count >= limit) {
      return false;
    }

    record.count++;
    return true;
  }
}
