import { SetMetadata } from '@nestjs/common';

export const CACHE_KEY = 'cache';

/**
 * 缓存装饰器
 * 用于标记需要缓存的接口
 * 
 * @example
 * @Get()
 * @Cache({ ttl: 300 })
 * async findAll() { ... }
 */
export const Cache = (options?: { ttl?: number; key?: string }) => 
  SetMetadata(CACHE_KEY, options);
